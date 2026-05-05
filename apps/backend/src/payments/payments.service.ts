import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  ContractDocumentStatus,
  ContractStatus,
  PaymentMethod,
  PaymentStatus,
} from "@prisma/client";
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

    const hasDoc = Boolean(dto.contractDocumentId);
    const hasLease = Boolean(dto.leaseContractId);
    if (hasDoc === hasLease) {
      throw new BadRequestException("Provide exactly one of contractDocumentId or leaseContractId");
    }

    if (dto.contractDocumentId) {
      return this.payContractDocumentDeposit(currentUser.sub, dto.method, dto.contractDocumentId);
    }
    return this.payLeaseContractDeposit(currentUser.sub, dto.method, dto.leaseContractId!);
  }

  private async payContractDocumentDeposit(tenantId: string, method: PaymentMethod, documentId: string) {
    const doc = await this.prisma.contractDocument.findUnique({
      where: { id: documentId },
    });
    if (!doc) throw new NotFoundException("Contract document not found");
    if (doc.tenant_id !== tenantId) {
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

    const ok = await this.runStubGateway(method, doc.deposit_amount);
    const status = ok ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;

    await this.prisma.contractDocumentDeposit.create({
      data: {
        contract_document_id: doc.id,
        method,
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
        leaseContractId: null as string | null,
        amount: doc.deposit_amount,
        method,
      },
    };
  }

  private async payLeaseContractDeposit(tenantId: string, method: PaymentMethod, contractId: string) {
    const lease = await this.prisma.contract.findUnique({
      where: { id: contractId },
    });
    if (!lease) throw new NotFoundException("Rental contract not found");
    if (lease.tenant_id !== tenantId) {
      throw new ForbiddenException("Not your rental contract");
    }
    if (lease.status !== ContractStatus.ACTIVE) {
      throw new BadRequestException("Rental contract is not active");
    }
    if (lease.deposit_amount <= 0) {
      throw new BadRequestException("No deposit required");
    }
    if (lease.deposit_paid) {
      throw new BadRequestException("Deposit already paid");
    }

    const ok = await this.runStubGateway(method, lease.deposit_amount);
    const payStatus = ok ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;

    await this.prisma.contractLeaseDeposit.create({
      data: {
        contract_id: lease.id,
        method,
        status: payStatus,
        amount: lease.deposit_amount,
        external_ref: ok ? `stub_${Date.now()}` : null,
      },
    });

    if (ok) {
      await this.prisma.contract.update({
        where: { id: lease.id },
        data: { deposit_paid: true },
      });
    }

    return {
      data: {
        success: ok,
        contractDocumentId: null as string | null,
        leaseContractId: lease.id,
        amount: lease.deposit_amount,
        method,
      },
    };
  }

  private async runStubGateway(method: PaymentMethod, amount: number): Promise<boolean> {
    void method;
    void amount;
    return true;
  }
}
