import { ForbiddenException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  async listNotifications(user: RequestUser, limit = 30) {
    const take = Math.min(Math.max(limit, 1), 50);
    const rows = await this.prisma.notification.findMany({
      where: { user_id: user.sub },
      orderBy: { created_at: "desc" },
      take,
      select: { id: true, title: true, body: true, created_at: true },
    });
    return {
      data: rows.map((r) => ({
        id: r.id,
        title: r.title,
        body: r.body,
        createdAt: r.created_at.toISOString(),
      })),
    };
  }

  async tenantHome(user: RequestUser) {
    if (user.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can access tenant home");
    }

    const contract = await this.prisma.contract.findFirst({
      where: { tenant_id: user.sub, status: "ACTIVE" },
      select: {
        id: true,
        status: true,
        start_date: true,
        end_date: true,
        room: {
          select: {
            id: true,
            name: true,
            base_price: true,
            status: true,
            property: { select: { id: true, name: true, address: true } },
          },
        },
        landlord: {
          select: {
            user: { select: { email: true, phone: true } },
          },
        },
        invoices: {
          orderBy: { created_at: "desc" },
          take: 5,
          select: {
            id: true,
            status: true,
            total_amount: true,
            month: true,
            year: true,
            due_date: true,
            created_at: true,
          },
        },
        nonRenewalRequests: {
          orderBy: { created_at: "desc" },
          take: 1,
          select: {
            id: true,
            tenant_message: true,
            status: true,
            landlord_note: true,
            responded_at: true,
            created_at: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    if (!contract) {
      return {
        data: {
          contract: null,
          room: null,
          landlord: null,
          recentInvoices: [] as const,
          latestInvoice: null,
          nonRenewalRequest: null,
        },
      };
    }

    const lu = contract.landlord.user;
    const landlordName = lu.email ?? lu.phone ?? "";

    return {
      data: {
        contract: {
          id: contract.id,
          status: contract.status.toLowerCase(),
          startDate: contract.start_date.toISOString(),
          endDate: contract.end_date.toISOString(),
        },
        room: {
          id: contract.room.id,
          name: contract.room.name,
          basePrice: contract.room.base_price,
          status: contract.room.status.toLowerCase(),
          propertyName: contract.room.property.name,
          address: contract.room.property.address,
        },
        landlord: {
          name: landlordName,
          email: lu.email,
          phone: lu.phone,
        },
        recentInvoices: contract.invoices.map((inv) => ({
          id: inv.id,
          status: inv.status.toLowerCase(),
          totalAmount: inv.total_amount,
          month: inv.month,
          year: inv.year,
          dueDate: inv.due_date?.toISOString() ?? null,
          createdAt: inv.created_at.toISOString(),
        })),
        latestInvoice: contract.invoices[0]
          ? {
              id: contract.invoices[0].id,
              status: contract.invoices[0].status.toLowerCase(),
              totalAmount: contract.invoices[0].total_amount,
              month: contract.invoices[0].month,
              year: contract.invoices[0].year,
              dueDate: contract.invoices[0].due_date?.toISOString() ?? null,
              createdAt: contract.invoices[0].created_at.toISOString(),
            }
          : null,
        nonRenewalRequest: contract.nonRenewalRequests[0]
          ? {
              id: contract.nonRenewalRequests[0].id,
              tenantMessage: contract.nonRenewalRequests[0].tenant_message,
              status: contract.nonRenewalRequests[0].status.toLowerCase(),
              landlordNote: contract.nonRenewalRequests[0].landlord_note,
              respondedAt:
                contract.nonRenewalRequests[0].responded_at?.toISOString() ?? null,
              createdAt: contract.nonRenewalRequests[0].created_at.toISOString(),
            }
          : null,
      },
    };
  }
}
