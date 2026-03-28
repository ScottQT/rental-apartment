import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InvoiceStatus } from "@prisma/client";
import type { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { PrismaService } from "../prisma/prisma.service";

export type MonthlyRevenueRow = { month: string; revenue: number };

@Injectable()
export class RevenueService {
  constructor(private readonly prisma: PrismaService) {}

  async monthlySummary(currentUser: RequestUser) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlords can view revenue");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    const [paidAgg, unpaidAgg] = await Promise.all([
      this.prisma.invoice.groupBy({
        by: ["year", "month"],
        where: {
          status: InvoiceStatus.PAID,
          contract: { landlord_id: landlord.id },
        },
        _sum: { total_amount: true },
      }),
      this.prisma.invoice.aggregate({
        where: {
          status: InvoiceStatus.UNPAID,
          contract: { landlord_id: landlord.id },
        },
        _sum: { total_amount: true },
      }),
    ]);

    const paidMap = new Map<string, number>();
    let totalPaidRevenue = 0;
    for (const row of paidAgg) {
      const key = `${row.year}-${String(row.month).padStart(2, "0")}`;
      const amt = row._sum.total_amount ?? 0;
      paidMap.set(key, amt);
      totalPaidRevenue += amt;
    }

    const now = new Date();
    const data: MonthlyRevenueRow[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      data.push({ month: key, revenue: paidMap.get(key) ?? 0 });
    }

    const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const prevD = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevKey = `${prevD.getFullYear()}-${String(prevD.getMonth() + 1).padStart(2, "0")}`;

    const cur = paidMap.get(currentKey) ?? 0;
    const prev = paidMap.get(prevKey) ?? 0;
    let growthPercent: number | null = null;
    if (prev > 0) {
      growthPercent = Math.round(((cur - prev) / prev) * 1000) / 10;
    } else if (cur > 0) {
      growthPercent = null;
    }

    /** Spec: data = monthly series YYYY-MM; optional metrics alongside */
    return {
      data,
      totalPaidRevenue,
      unpaidTotal: unpaidAgg._sum.total_amount ?? 0,
      growthPercent,
    };
  }
}
