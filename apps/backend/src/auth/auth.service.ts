import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { randomBytes, createHash } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { Role } from "../common/auth/roles";
import { UserStatus } from "@prisma/client";

function assertRoleAllowedForSelfRegister(role: Role) {
  if (role === Role.ADMIN) {
    throw new BadRequestException("ADMIN cannot self-register");
  }
}

function secondsFromEnv(value: string | undefined, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function hashRefreshToken(raw: string) {
  return createHash("sha256").update(raw).digest("hex");
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (!dto.email && !dto.phone) {
      throw new BadRequestException("Either email or phone is required");
    }
    assertRoleAllowedForSelfRegister(dto.role);

    const passwordHash = await bcrypt.hash(dto.password, 10);
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email ?? null,
          phone: dto.phone ?? null,
          passwordHash,
          role: dto.role,
          ...(dto.role === Role.LANDLORD ? { landlordProfile: { create: {} } } : {}),
        },
        select: { id: true, email: true, phone: true, role: true, status: true },
      });
      return { data: user };
    } catch (err: unknown) {
      // Prisma unique constraint (email/phone)
      const code = (err as { code?: string })?.code;
      const target = (err as { meta?: { target?: string[] } })?.meta?.target ?? [];
      if (code === "P2002") {
        if (target.includes("email")) throw new ConflictException("Email already exists");
        if (target.includes("phone")) throw new ConflictException("Phone already exists");
        throw new ConflictException("User already exists");
      }
      throw err;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.identifier }, { phone: dto.identifier }],
        status: UserStatus.ACTIVE,
      },
    });
    if (!user) throw new BadRequestException("Invalid credentials");

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new BadRequestException("Invalid credentials");

    const accessToken = await this.jwt.signAsync(
      { sub: user.id, role: user.role },
      {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: secondsFromEnv(process.env.JWT_ACCESS_TTL_SECONDS, 900),
      },
    );

    const refreshTokenTtl = secondsFromEnv(process.env.JWT_REFRESH_TTL_SECONDS, 60 * 60 * 24 * 30);
    const refreshTokenRaw = randomBytes(48).toString("base64url");
    const refreshTokenHash = hashRefreshToken(refreshTokenRaw);
    const expiresAt = new Date(Date.now() + refreshTokenTtl * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refreshTokenHash,
        expiresAt,
      },
    });

    return {
      data: {
        accessToken,
        refreshToken: refreshTokenRaw,
        user: { id: user.id, email: user.email, phone: user.phone, role: user.role },
      },
    };
  }

  async refresh(refreshTokenRaw: string) {
    if (!refreshTokenRaw) throw new BadRequestException("Missing refresh token");

    const tokenHash = hashRefreshToken(refreshTokenRaw);
    const existing = await this.prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null },
      include: { user: true },
    });

    if (!existing) throw new BadRequestException("Invalid refresh token");
    if (existing.expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException("Expired refresh token");
    }
    if (existing.user.status !== UserStatus.ACTIVE) {
      throw new BadRequestException("User is not active");
    }

    const accessToken = await this.jwt.signAsync(
      { sub: existing.user.id, role: existing.user.role },
      {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: secondsFromEnv(process.env.JWT_ACCESS_TTL_SECONDS, 900),
      },
    );

    const refreshTokenTtl = secondsFromEnv(process.env.JWT_REFRESH_TTL_SECONDS, 60 * 60 * 24 * 30);
    const nextRaw = randomBytes(48).toString("base64url");
    const nextHash = hashRefreshToken(nextRaw);
    const nextExpiresAt = new Date(Date.now() + refreshTokenTtl * 1000);

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date() },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: existing.userId,
          tokenHash: nextHash,
          expiresAt: nextExpiresAt,
        },
      }),
    ]);

    return { data: { accessToken, refreshToken: nextRaw } };
  }

  async logout(refreshTokenRaw: string) {
    if (!refreshTokenRaw) throw new BadRequestException("Missing refresh token");
    const tokenHash = hashRefreshToken(refreshTokenRaw);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { data: { ok: true } };
  }
}

