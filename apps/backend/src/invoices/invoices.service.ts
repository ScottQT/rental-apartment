import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  ActivityEntity,
  ActivityType,
  ContractStatus,
  InvoiceStatus,
  PaymentStatus,
} from "@prisma/client";
import { Role } from "../common/auth/roles";
import type { RequestUser } from "../common/http/request-user";
import { ActivitiesService } from "../activities/activities.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateInvoiceDto } from "./dto/create-invoice.dto";
import { PayInvoiceDto } from "./dto/pay-invoice.dto";

type JwtUser = { sub: string; role: Role };

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activities: ActivitiesService,
  ) {}

  async create(currentUser: JwtUser, dto: CreateInvoiceDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can create invoices");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    const contract = await this.prisma.contract.findFirst({
      where: {
        id: dto.contractId,
        landlord_id: landlord.id,
        status: ContractStatus.ACTIVE,
      },
      select: { id: true },
    });
    if (!contract) {
      throw new NotFoundException("Contract not found or not active");
    }

    const total = dto.items.reduce((s, it) => s + it.amount, 0);
    if (total <= 0) throw new BadRequestException("Invoice total must be positive");

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : undefined;

    try {
      const invoice = await this.prisma.$transaction(async (tx) => {
        const inv = await tx.invoice.create({
          data: {
            contract_id: dto.contractId,
            month: dto.month,
            year: dto.year,
            due_date: dueDate,
            status: InvoiceStatus.UNPAID,
            total_amount: total,
            penalty_amount: 0,
            items: {
              create: dto.items.map((it) => ({
                type: it.type,
                amount: it.amount,
              })),
            },
          },
          select: { id: true, month: true, year: true, total_amount: true },
        });
        return inv;
      });

      await this.activities.record({
        userId: currentUser.sub,
        type: ActivityType.CREATE_INVOICE,
        entity: ActivityEntity.INVOICE,
        entityId: invoice.id,
        description: `Invoice ${dto.month}/${dto.year} created (${total})`,
        metadata: { contractId: dto.contractId, total },
      });

      return { data: invoice };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("Unique constraint") || msg.includes("unique constraint")) {
        throw new BadRequestException("Invoice already exists for this contract and period");
      }
      throw e;
    }
  }

  async pay(currentUser: JwtUser, invoiceId: string, dto: PayInvoiceDto) {
    if (currentUser.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can pay invoice");
    }

    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, status: InvoiceStatus.UNPAID },
      select: {
        id: true,
        total_amount: true,
        contract: {
          select: {
            id: true,
            tenant_id: true,
            members: { select: { user_id: true } },
          },
        },
      },
    });
    if (!invoice) throw new NotFoundException("Invoice not found or already paid");

    const allowed =
      invoice.contract.tenant_id === currentUser.sub ||
      invoice.contract.members.some((m) => m.user_id === currentUser.sub);
    if (!allowed) throw new ForbiddenException("Not a party on this contract");

    const payment = await this.prisma.$transaction(async (tx) => {
      const p = await tx.payment.create({
        data: {
          invoice_id: invoice.id,
          method: dto.method,
          status: PaymentStatus.SUCCESS,
        },
        select: { id: true },
      });
      await tx.invoice.update({
        where: { id: invoice.id },
        data: { status: InvoiceStatus.PAID },
      });
      return p;
    });

    await this.activities.record({
      userId: currentUser.sub,
      type: ActivityType.PAY_INVOICE,
      entity: ActivityEntity.PAYMENT,
      entityId: payment.id,
      description: `Paid invoice (${invoice.total_amount})`,
      metadata: { invoiceId: invoice.id, amount: invoice.total_amount, method: dto.method },
    });

    return { data: { paymentId: payment.id, invoiceId: invoice.id } };
  }
}
