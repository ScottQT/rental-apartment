import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { ActivityEntity, ActivityType } from "@prisma/client";
import { Role } from "../common/auth/roles";
import type { RequestUser } from "../common/http/request-user";
import { PrismaService } from "../prisma/prisma.service";

export type RecordActivityInput = {
  userId: string;
  type: ActivityType;
  entity: ActivityEntity;
  entityId?: string | null;
  description: string;
  metadata?: Prisma.InputJsonValue;
};

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: RecordActivityInput) {
    return this.prisma.activity.create({
      data: {
        user_id: input.userId,
        type: input.type,
        entity: input.entity,
        entity_id: input.entityId ?? null,
        description: input.description,
        metadata: input.metadata ?? undefined,
      },
    });
  }

  async listForUser(currentUser: RequestUser, limit: number) {
    const take = Math.min(Math.max(limit, 1), 50);

    if (currentUser.role === Role.LANDLORD) {
      return this.listForLandlord(currentUser.sub, take);
    }
    if (currentUser.role === Role.TENANT) {
      return this.listForTenant(currentUser.sub, take);
    }

    return { data: [] as const };
  }

  /** Single landlord graph read + one activity query */
  private async listForLandlord(userId: string, take: number) {
    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: userId },
      select: {
        contracts: {
          select: {
            id: true,
            invoices: { select: { id: true, payments: { select: { id: true } } } },
          },
        },
        properties: {
          select: { id: true, rooms: { select: { id: true } } },
        },
      },
    });
    if (!landlord) return { data: [] as const };

    const propertyIds = landlord.properties.map((p) => p.id);
    const roomIds = landlord.properties.flatMap((p) => p.rooms.map((r) => r.id));
    const contractIds = landlord.contracts.map((c) => c.id);
    const invoiceIds = landlord.contracts.flatMap((c) => c.invoices.map((i) => i.id));
    const paymentIds = landlord.contracts.flatMap((c) =>
      c.invoices.flatMap((i) => i.payments.map((p) => p.id)),
    );

    return this.fetchActivitiesOr(
      userId,
      { propertyIds, roomIds, contractIds, invoiceIds, paymentIds },
      take,
    );
  }

  /** Contracts (+ invoices/payments) in one query, then activity list */
  private async listForTenant(userId: string, take: number) {
    const contracts = await this.prisma.contract.findMany({
      where: {
        OR: [{ tenant_id: userId }, { members: { some: { user_id: userId } } }],
      },
      select: {
        id: true,
        room_id: true,
        invoices: { select: { id: true, payments: { select: { id: true } } } },
      },
    });

    const contractIds = contracts.map((c) => c.id);
    const roomIds = [...new Set(contracts.map((c) => c.room_id))];
    const invoiceIds = contracts.flatMap((c) => c.invoices.map((i) => i.id));
    const paymentIds = contracts.flatMap((c) => c.invoices.flatMap((i) => i.payments.map((p) => p.id)));

    const propertyIds = await this.prisma.property.findMany({
      where: { rooms: { some: { id: { in: roomIds } } } },
      select: { id: true },
    }).then((rows) => rows.map((r) => r.id));

    return this.fetchActivitiesOr(
      userId,
      { propertyIds, roomIds, contractIds, invoiceIds, paymentIds },
      take,
    );
  }

  private async fetchActivitiesOr(
    userId: string,
    buckets: {
      propertyIds: string[];
      roomIds: string[];
      contractIds: string[];
      invoiceIds: string[];
      paymentIds: string[];
    },
    take: number,
  ) {
    const or: Prisma.ActivityWhereInput[] = [{ user_id: userId }];

    if (buckets.propertyIds.length) {
      or.push({ entity: ActivityEntity.PROPERTY, entity_id: { in: buckets.propertyIds } });
    }
    if (buckets.roomIds.length) {
      or.push({ entity: ActivityEntity.ROOM, entity_id: { in: buckets.roomIds } });
    }
    if (buckets.contractIds.length) {
      or.push({ entity: ActivityEntity.CONTRACT, entity_id: { in: buckets.contractIds } });
    }
    if (buckets.invoiceIds.length) {
      or.push({ entity: ActivityEntity.INVOICE, entity_id: { in: buckets.invoiceIds } });
    }
    if (buckets.paymentIds.length) {
      or.push({ entity: ActivityEntity.PAYMENT, entity_id: { in: buckets.paymentIds } });
    }

    const rows = await this.prisma.activity.findMany({
      where: { OR: or },
      orderBy: { created_at: "desc" },
      take,
      select: {
        id: true,
        type: true,
        entity: true,
        entity_id: true,
        description: true,
        metadata: true,
        created_at: true,
      },
    });

    return { data: rows.map(serializeActivity) };
  }
}

function serializeActivity(row: {
  id: string;
  type: ActivityType;
  entity: ActivityEntity;
  entity_id: string | null;
  description: string;
  metadata: Prisma.JsonValue | null;
  created_at: Date;
}) {
  return {
    id: row.id,
    type: row.type,
    entity: row.entity,
    entityId: row.entity_id,
    description: row.description,
    metadata: row.metadata,
    createdAt: row.created_at.toISOString(),
  };
}
