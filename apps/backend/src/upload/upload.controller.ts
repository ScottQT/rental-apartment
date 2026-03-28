import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ActivityEntity, ActivityType } from "@prisma/client";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { ActivitiesService } from "../activities/activities.service";
import { PrismaService } from "../prisma/prisma.service";
import { mkdirSync, existsSync } from "fs";
import { diskStorage } from "multer";
import { extname, join } from "path";
import { randomUUID } from "crypto";

type RequestWithUser = { user?: { sub: string; role: Role } };

const UPLOAD_DIR = join(process.cwd(), "uploads");
const MAX_BYTES = 5 * 1024 * 1024;

function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });
}

@Controller("/api/v1/upload")
@UseGuards(RolesGuard)
export class UploadController {
  constructor(
    private readonly activities: ActivitiesService,
    private readonly prisma: PrismaService,
  ) {}
  @Post()
  @Roles(Role.LANDLORD, Role.TENANT)
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: MAX_BYTES },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadDir();
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const safe = ext === ".png" ? ".png" : ".jpg";
          cb(null, `${randomUUID()}${safe}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const ok = file.mimetype === "image/jpeg" || file.mimetype === "image/png";
        if (!ok) return cb(new BadRequestException("Only JPG or PNG images are allowed"), false);
        cb(null, true);
      },
    }),
  )
  async upload(
    @Req() req: RequestWithUser,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body("roomId") roomId?: string,
  ) {
    if (!req.user) throw new BadRequestException("Missing user");
    if (!file) throw new BadRequestException("File is required");

    const url = `/uploads/${file.filename}`;

    let entityId: string | null = null;
    if (roomId?.trim()) {
      const room = await this.prisma.room.findFirst({
        where: {
          id: roomId.trim(),
          property: { landlord: { user_id: req.user.sub } },
        },
        select: { id: true },
      });
      if (!room) throw new BadRequestException("Invalid roomId");
      entityId = room.id;
    }

    await this.activities.record({
      userId: req.user.sub,
      type: ActivityType.UPLOAD_IMAGE,
      entity: ActivityEntity.ROOM,
      entityId,
      description: entityId ? "Room image uploaded" : "Image uploaded",
      metadata: { url },
    });

    return { data: { url } };
  }

  @Post("contract-pdf")
  @Roles(Role.LANDLORD)
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 15 * 1024 * 1024 },
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadDir();
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const safe = ext === ".pdf" ? ".pdf" : ".pdf";
          cb(null, `${randomUUID()}${safe}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const ok = file.mimetype === "application/pdf" || extname(file.originalname).toLowerCase() === ".pdf";
        if (!ok) return cb(new BadRequestException("Only PDF is allowed"), false);
        cb(null, true);
      },
    }),
  )
  async uploadContractPdf(
    @Req() req: RequestWithUser,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!req.user) throw new BadRequestException("Missing user");
    if (!file) throw new BadRequestException("File is required");

    const url = `/uploads/${file.filename}`;

    await this.activities.record({
      userId: req.user.sub,
      type: ActivityType.UPLOAD_IMAGE,
      entity: ActivityEntity.ROOM,
      entityId: null,
      description: "Contract PDF uploaded",
      metadata: { url },
    });

    return { data: { url } };
  }
}
