import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { ListTenantsQueryDto } from "./dto/list-tenants-query.dto";

@Injectable()
export class TenantsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(currentUser: RequestUser, query: ListTenantsQueryDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can access tenants");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    const contracts = await this.prisma.contract.findMany({
      where: {
        landlord_id: landlord.id,
        ...(query.propertyId ? { room: { property_id: query.propertyId } } : {}),
        ...(query.roomId ? { room_id: query.roomId } : {}),
        ...(query.status ? { tenant: { status: query.status.toUpperCase() as never } } : {}),
      },
      select: {
        status: true,
        room: { select: { id: true, name: true, status: true } },
        tenant: {
          select: {
            id: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        invoices: { where: { status: "UNPAID" }, select: { id: true }, take: 1 },
      },
      orderBy: { created_at: "desc" },
    });

    const rows = contracts.map((c) => ({
      id: c.tenant.id,
      name: c.tenant.email ?? c.tenant.phone ?? c.tenant.id,
      status: c.tenant.status.toLowerCase(),
      debt: c.invoices.length > 0,
      room: { id: c.room.id, room_number: c.room.name, status: c.room.status.toLowerCase() },
      contractStatus: c.status.toLowerCase(),
      paymentStatus: c.invoices.length > 0 ? ("unpaid" as const) : ("paid" as const),
    }));

    const unique = new Map<string, (typeof rows)[number]>();
    for (const r of rows) {
      if (!unique.has(r.id)) unique.set(r.id, r);
    }
    let data = Array.from(unique.values());
    if (query.debt) {
      const debtFlag = query.debt === "true";
      data = data.filter((d) => d.debt === debtFlag);
    }
    return { data };
  }

  async detail(currentUser: RequestUser, tenantId: string) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can access tenant detail");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    const tenant = await this.prisma.user.findFirst({
      where: {
        id: tenantId,
        OR: [
          {
            tenantContracts: {
              some: {
                landlord_id: landlord.id,
              },
            },
          },
        ],
      },
      select: {
        id: true,
        email: true,
        phone: true,
        status: true,
        tenantContracts: {
          where: { landlord_id: landlord.id },
          select: {
            id: true,
            status: true,
            room: { select: { id: true, name: true } },
            start_date: true,
            end_date: true,
            invoices: {
              select: {
                id: true,
                status: true,
                total_amount: true,
                payments: { select: { id: true, status: true, method: true, created_at: true } },
              },
            },
          },
          orderBy: { created_at: "desc" },
        },
      },
    });

    if (!tenant) throw new NotFoundException("Tenant not found in your properties");
    const hasActive = tenant.tenantContracts.some((c) => c.status === "ACTIVE");

    return {
      data: {
        id: tenant.id,
        email: tenant.email,
        phone: tenant.phone,
        status: tenant.status.toLowerCase(),
        current_state: hasActive ? "dang_thue" : "da_roi_di",
        contracts: tenant.tenantContracts,
      },
    };
  }
}

