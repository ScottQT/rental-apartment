import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { NonRenewalRequestStatus } from "@prisma/client";
import { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class NonRenewalService {
  constructor(private readonly prisma: PrismaService) {}

  async createRequest(user: RequestUser, contractId: string, tenantMessage?: string) {
    if (user.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can submit this request");
    }

    const contract = await this.prisma.contract.findFirst({
      where: { id: contractId, tenant_id: user.sub, status: "ACTIVE" },
      select: {
        id: true,
        landlord: { select: { user_id: true } },
        room: { select: { name: true, property: { select: { name: true } } } },
      },
    });
    if (!contract) {
      throw new NotFoundException("Active rental contract not found");
    }

    const pending = await this.prisma.contractNonRenewalRequest.findFirst({
      where: { contract_id: contractId, status: NonRenewalRequestStatus.PENDING },
    });
    if (pending) {
      throw new BadRequestException("You already have a pending non-renewal request for this contract");
    }

    const row = await this.prisma.contractNonRenewalRequest.create({
      data: {
        contract_id: contractId,
        tenant_message: tenantMessage?.trim() || null,
      },
    });

    const place = `${contract.room.property.name} · ${contract.room.name}`;
    try {
      await this.prisma.notification.create({
        data: {
          user_id: contract.landlord.user_id,
          title: "Yêu cầu không gia hạn hợp đồng",
          body: `Người thuê gửi yêu cầu ngừng gia hạn — ${place}.`.slice(0, 500),
        },
      });
    } catch {
      /* non-blocking */
    }

    return { data: this.toDto(row) };
  }

  async listMine(user: RequestUser) {
    if (user.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant");
    }

    const rows = await this.prisma.contractNonRenewalRequest.findMany({
      where: { contract: { tenant_id: user.sub } },
      orderBy: { created_at: "desc" },
      take: 40,
      include: {
        contract: {
          select: {
            id: true,
            room: { select: { name: true, property: { select: { name: true } } } },
          },
        },
      },
    });

    return {
      data: rows.map((r) => ({
        ...this.toDto(r),
        roomLabel: `${r.contract.room.property.name} · ${r.contract.room.name}`,
      })),
    };
  }

  async listInbox(user: RequestUser) {
    if (user.role !== Role.LANDLORD && user.role !== Role.ADMIN) {
      throw new ForbiddenException("Only landlord");
    }

    const landlord =
      user.role === Role.LANDLORD
        ? await this.prisma.landlordProfile.findUnique({
            where: { user_id: user.sub },
            select: { id: true },
          })
        : null;

    if (user.role === Role.LANDLORD && !landlord) {
      throw new NotFoundException("Landlord profile not found");
    }

    const rows = await this.prisma.contractNonRenewalRequest.findMany({
      where:
        user.role === Role.ADMIN
          ? {}
          : { contract: { landlord_id: landlord!.id } },
      orderBy: { created_at: "desc" },
      take: 80,
      include: {
        contract: {
          select: {
            id: true,
            tenant: { select: { email: true, phone: true } },
            room: { select: { name: true, property: { select: { name: true } } } },
          },
        },
      },
    });

    const rank = (s: NonRenewalRequestStatus) =>
      s === NonRenewalRequestStatus.PENDING ? 0 : 1;
    rows.sort((a, b) => {
      const d = rank(a.status) - rank(b.status);
      if (d !== 0) return d;
      return b.created_at.getTime() - a.created_at.getTime();
    });

    return {
      data: rows.map((r) => {
        const t = r.contract.tenant;
        const tenantLabel = t.email ?? t.phone ?? r.contract.id;
        return {
          ...this.toDto(r),
          roomLabel: `${r.contract.room.property.name} · ${r.contract.room.name}`,
          tenantLabel,
        };
      }),
    };
  }

  async respond(user: RequestUser, requestId: string, agreed: boolean, landlordNote?: string) {
    if (user.role !== Role.LANDLORD && user.role !== Role.ADMIN) {
      throw new ForbiddenException("Only landlord can respond");
    }

    const landlordProfile =
      user.role === Role.LANDLORD
        ? await this.prisma.landlordProfile.findUnique({
            where: { user_id: user.sub },
            select: { id: true },
          })
        : null;

    if (user.role === Role.LANDLORD && !landlordProfile) {
      throw new NotFoundException("Landlord profile not found");
    }

    const row = await this.prisma.contractNonRenewalRequest.findUnique({
      where: { id: requestId },
      include: {
        contract: {
          select: { landlord_id: true, tenant_id: true },
        },
      },
    });
    if (!row) {
      throw new NotFoundException("Request not found");
    }
    if (user.role === Role.LANDLORD && row.contract.landlord_id !== landlordProfile!.id) {
      throw new ForbiddenException("Not your contract");
    }
    if (row.status !== NonRenewalRequestStatus.PENDING) {
      throw new BadRequestException("This request was already answered");
    }

    const note = landlordNote?.trim() || null;
    const updated = await this.prisma.contractNonRenewalRequest.update({
      where: { id: requestId },
      data: {
        status: agreed ? NonRenewalRequestStatus.APPROVED : NonRenewalRequestStatus.REJECTED,
        landlord_note: note,
        responded_at: new Date(),
      },
    });

    const tenantBody =
      note ||
      (agreed
        ? "Chủ nhà đã ghi nhận yêu cầu không gia hạn của bạn."
        : "Chủ nhà đã phản hồi. Vui lòng xem ghi chú trong ứng dụng.");

    try {
      await this.prisma.notification.create({
        data: {
          user_id: row.contract.tenant_id,
          title: agreed ? "Chủ nhà đồng ý ngừng gia hạn" : "Phản hồi về gia hạn hợp đồng",
          body: tenantBody.slice(0, 500),
        },
      });
    } catch {
      /* non-blocking */
    }

    return { data: this.toDto(updated) };
  }

  private toDto(r: {
    id: string;
    contract_id: string;
    tenant_message: string | null;
    status: NonRenewalRequestStatus;
    landlord_note: string | null;
    responded_at: Date | null;
    created_at: Date;
  }) {
    return {
      id: r.id,
      contractId: r.contract_id,
      tenantMessage: r.tenant_message,
      status: r.status.toLowerCase(),
      landlordNote: r.landlord_note,
      respondedAt: r.responded_at?.toISOString() ?? null,
      createdAt: r.created_at.toISOString(),
    };
  }
}
