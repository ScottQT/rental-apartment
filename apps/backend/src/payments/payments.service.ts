import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ContractDocumentStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import type { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { PrismaService } from "../prisma/prisma.service";
import type { PayDepositDto } from "./dto/pay-deposit.dto";

/** Stub gateway: replace with MoMo / VNPay / bank integrations. */
@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async payDeposit(currentUser: RequestUser, dto: PayDepositDto) {
    if (currentUser.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can pay deposit");
    }
    if (dto.method === PaymentMethod.CASH) {
      throw new BadRequestException("Use an electronic method for online deposit");
    }

    const doc = await this.prisma.contractDocument.findUnique({
      where: { id: dto.contractDocumentId },
    });
    if (!doc) throw new NotFoundException("Contract document not found");
    if (doc.tenant_id !== currentUser.sub) {
      throw new ForbiddenException("Not your contract");
    }
    if (doc.status !== ContractDocumentStatus.ACCEPTED) {
      throw new BadRequestException("Contract must be accepted before deposit");
    }
    if (doc.deposit_amount <= 0) {
      throw new BadRequestException("No deposit required");
    }
    if (doc.deposit_paid) {
      throw new BadRequestException("Deposit already paid");
    }

    const ok = await this.runStubGateway(dto.method, doc.deposit_amount);
    const status = ok ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;

    await this.prisma.contractDocumentDeposit.create({
      data: {
        contract_document_id: doc.id,
        method: dto.method,
        status,
        amount: doc.deposit_amount,
        external_ref: ok ? `stub_${Date.now()}` : null,
      },
    });

    if (ok) {
      await this.prisma.contractDocument.update({
        where: { id: doc.id },
        data: { deposit_paid: true },
      });
    }

    return {
      data: {
        success: ok,
        contractDocumentId: doc.id,
        amount: doc.deposit_amount,
        method: dto.method,
      },
    };
  }

  private async runStubGateway(method: PaymentMethod, amount: number): Promise<boolean> {
    void method;
    void amount;
    return true;
  }
}
