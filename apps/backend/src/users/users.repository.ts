import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UserStatus } from "@prisma/client";

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findActiveTenantById(id: string) {
    return this.prisma.user.findFirst({
      where: { id, role: "TENANT", status: UserStatus.ACTIVE },
    });
  }

  blockUser(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.BLOCKED },
      select: { id: true, status: true },
    });
  }
}

