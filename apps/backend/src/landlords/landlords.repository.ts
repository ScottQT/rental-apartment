import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class LandlordsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findProfileByUserId(userId: string) {
    return this.prisma.landlordProfile.findUnique({
      where: { user_id: userId },
    });
  }

  async createForUser(userId: string) {
    const created = await this.prisma.landlordProfile.create({
      data: { user_id: userId },
      select: { id: true, user_id: true },
    });
    await this.prisma.user.update({
      where: { id: userId },
      data: { role: "LANDLORD" },
      select: { id: true },
    });
    return created;
  }
}

