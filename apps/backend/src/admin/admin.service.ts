import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [usersByRole, properties, rooms, activeContracts] = await Promise.all([
      this.prisma.user.groupBy({
        by: ["role"],
        _count: { _all: true },
      }),
      this.prisma.property.count(),
      this.prisma.room.count(),
      this.prisma.contract.count({ where: { status: "ACTIVE" } }),
    ]);

    const userTotal = usersByRole.reduce((acc, g) => acc + g._count._all, 0);
    const byRole = Object.fromEntries(usersByRole.map((g) => [g.role, g._count._all])) as Record<
      string,
      number
    >;

    return {
      data: {
        users: { total: userTotal, byRole },
        properties,
        rooms,
        activeContracts,
      },
    };
  }

  async listUsers(pageRaw: number, limitRaw: number) {
    const page = Math.max(1, pageRaw);
    const limit = Math.min(100, Math.max(1, limitRaw));
    const skip = (page - 1) * limit;

    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          created_at: true,
        },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: {
        items: rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}
