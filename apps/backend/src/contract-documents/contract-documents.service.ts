import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ContractDocumentStatus, MessageType, Prisma } from "@prisma/client";
import type { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { ChatService } from "../chat/chat.service";
import { ContractsService } from "../contracts/contracts.service";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateContractDocumentDto } from "./dto/create-contract-document.dto";
import type { SendContractDocumentDto } from "./dto/send-contract-document.dto";
import type { UpdateContractDocumentDto } from "./dto/update-contract-document.dto";
import {
  EN_RENTAL_LEGAL_TEMPLATE_HTML,
  EN_RENTAL_LEGAL_TEMPLATE_NAME,
} from "./templates/en-rental-legal.template";
import {
  VN_RENTAL_LEGAL_TEMPLATE_HTML,
  VN_RENTAL_LEGAL_TEMPLATE_NAME,
} from "./templates/vn-rental-legal.template";

const DEPRECATED_CONTRACT_TEMPLATE_NAMES = [
  "Short agreement (EN)",
  "Standard lease (VN) — ngắn",
] as const;

function addYears(d: Date, y: number) {
  const x = new Date(d);
  x.setFullYear(x.getFullYear() + y);
  return x;
}

function previewFromHtml(html: string | null | undefined): string {
  if (!html?.trim()) return "";
  const t = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return t.slice(0, 200);
}

@Injectable()
export class ContractDocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly contractsService: ContractsService,
    private readonly chatService: ChatService,
  ) {}

  private async ensureTemplateByName(name: string, content: string, createdBy = "system") {
    const hit = await this.prisma.contractTemplate.findFirst({ where: { name } });
    if (!hit) {
      await this.prisma.contractTemplate.create({
        data: { name, content, created_by: createdBy },
      });
    }
  }

  async ensureDefaultTemplates() {
    await this.prisma.contractTemplate.deleteMany({
      where: { name: { in: [...DEPRECATED_CONTRACT_TEMPLATE_NAMES] } },
    });
    await this.ensureTemplateByName(VN_RENTAL_LEGAL_TEMPLATE_NAME, VN_RENTAL_LEGAL_TEMPLATE_HTML);
    await this.ensureTemplateByName(EN_RENTAL_LEGAL_TEMPLATE_NAME, EN_RENTAL_LEGAL_TEMPLATE_HTML);
  }

  async listTemplates() {
    await this.ensureDefaultTemplates();
    const rows = await this.prisma.contractTemplate.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, created_at: true },
    });
    return { data: rows };
  }

  async getTemplate(id: string) {
    await this.ensureDefaultTemplates();
    const t = await this.prisma.contractTemplate.findUnique({
      where: { id },
      select: { id: true, name: true, content: true },
    });
    if (!t) throw new NotFoundException("Template not found");
    return { data: t };
  }

  private async assertLandlord(currentUser: RequestUser) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can manage contract documents");
    }
    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");
    return landlord;
  }

  async create(currentUser: RequestUser, dto: CreateContractDocumentDto) {
    const landlord = await this.assertLandlord(currentUser);

    const room = await this.prisma.room.findFirst({
      where: { id: dto.roomId, property: { landlord_id: landlord.id } },
      select: { id: true, name: true, base_price: true, property: { select: { name: true } } },
    });
    if (!room) throw new NotFoundException("Room not found");

    const tenant = await this.prisma.user.findFirst({
      where: { id: dto.tenantId, role: "TENANT", status: "ACTIVE" },
      select: { id: true },
    });
    if (!tenant) throw new NotFoundException("Tenant not found");

    let content = dto.content?.trim() || null;
    let templateId: string | null = null;
    if (dto.templateId) {
      const tpl = await this.prisma.contractTemplate.findUnique({ where: { id: dto.templateId } });
      if (!tpl) throw new NotFoundException("Template not found");
      templateId = tpl.id;
      if (!content) content = tpl.content;
    }

    if (!content && !dto.fileUrl?.trim()) {
      throw new BadRequestException("Provide templateId, content, or fileUrl");
    }

    const start = dto.startDate ? new Date(dto.startDate) : null;
    const end = dto.endDate ? new Date(dto.endDate) : null;
    if (start && end && start.getTime() >= end.getTime()) {
      throw new BadRequestException("startDate must be before endDate");
    }

    const doc = await this.prisma.contractDocument.create({
      data: {
        landlord_id: landlord.id,
        room_id: room.id,
        tenant_id: tenant.id,
        template_id: templateId,
        content,
        file_url: dto.fileUrl?.trim() || null,
        deposit_amount: dto.depositAmount ?? 0,
        start_date: start,
        end_date: end,
        status: ContractDocumentStatus.DRAFT,
      },
      select: {
        id: true,
        status: true,
        content: true,
        file_url: true,
        deposit_amount: true,
        room_id: true,
        tenant_id: true,
        start_date: true,
        end_date: true,
        created_at: true,
      },
    });

    return { data: doc };
  }

  async getOne(currentUser: RequestUser, id: string) {
    const doc = await this.prisma.contractDocument.findUnique({
      where: { id },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            base_price: true,
            address: true,
            property: { select: { name: true, address: true } },
          },
        },
        tenant: { select: { id: true, email: true, phone: true } },
        landlord: {
          select: {
            id: true,
            user_id: true,
            user: { select: { email: true, phone: true } },
          },
        },
      },
    });
    if (!doc) throw new NotFoundException("Contract document not found");

    if (currentUser.role === Role.LANDLORD) {
      if (doc.landlord.user_id !== currentUser.sub) {
        throw new ForbiddenException("Not your contract document");
      }
    } else if (currentUser.role === Role.TENANT) {
      if (doc.tenant_id !== currentUser.sub) {
        throw new ForbiddenException("Not your contract document");
      }
    } else {
      throw new ForbiddenException("Invalid role");
    }

    const { landlord, ...rest } = doc;
    const landlord_name =
      landlord.user.email ?? landlord.user.phone ?? "—";
    return {
      data: {
        ...rest,
        landlord_name,
      },
    };
  }

  async listForLandlord(currentUser: RequestUser) {
    const landlord = await this.assertLandlord(currentUser);
    const rows = await this.prisma.contractDocument.findMany({
      where: { landlord_id: landlord.id },
      orderBy: { updated_at: "desc" },
      take: 100,
      select: {
        id: true,
        status: true,
        deposit_amount: true,
        deposit_paid: true,
        room: { select: { id: true, name: true, property: { select: { name: true } } } },
        tenant: { select: { id: true, email: true, phone: true } },
        updated_at: true,
      },
    });
    return { data: rows };
  }

  private async loadDraftForLandlord(currentUser: RequestUser, id: string) {
    const landlord = await this.assertLandlord(currentUser);
    const doc = await this.prisma.contractDocument.findFirst({
      where: { id, landlord_id: landlord.id },
    });
    if (!doc) throw new NotFoundException("Contract document not found");
    return doc;
  }

  async update(currentUser: RequestUser, id: string, dto: UpdateContractDocumentDto) {
    const doc = await this.loadDraftForLandlord(currentUser, id);
    if (doc.status !== ContractDocumentStatus.DRAFT) {
      throw new BadRequestException("Only draft contracts can be edited");
    }

    const data: Prisma.ContractDocumentUpdateInput = {};
    if (dto.content !== undefined) data.content = dto.content;
    if (dto.fileUrl !== undefined) data.file_url = dto.fileUrl?.trim() || null;
    if (dto.depositAmount !== undefined) data.deposit_amount = dto.depositAmount;
    if (dto.startDate !== undefined) data.start_date = dto.startDate ? new Date(dto.startDate) : null;
    if (dto.endDate !== undefined) data.end_date = dto.endDate ? new Date(dto.endDate) : null;

    const start = dto.startDate !== undefined ? (data.start_date as Date | null) : doc.start_date;
    const end = dto.endDate !== undefined ? (data.end_date as Date | null) : doc.end_date;
    if (start && end && start.getTime() >= end.getTime()) {
      throw new BadRequestException("startDate must be before endDate");
    }

    const updated = await this.prisma.contractDocument.update({
      where: { id },
      data,
      select: {
        id: true,
        status: true,
        content: true,
        file_url: true,
        deposit_amount: true,
        start_date: true,
        end_date: true,
        updated_at: true,
      },
    });
    return { data: updated };
  }

  async send(currentUser: RequestUser, id: string, dto: SendContractDocumentDto) {
    const landlord = await this.assertLandlord(currentUser);
    const doc = await this.prisma.contractDocument.findFirst({
      where: { id, landlord_id: landlord.id },
      include: {
        room: { select: { id: true, name: true, property: { select: { name: true } } } },
      },
    });
    if (!doc) throw new NotFoundException("Contract document not found");
    if (doc.status !== ContractDocumentStatus.DRAFT) {
      throw new BadRequestException("Contract was already sent or finalized");
    }

    const conv = await this.prisma.conversation.findUnique({
      where: { id: dto.conversationId },
      select: {
        id: true,
        room_id: true,
        tenant_id: true,
        landlord_user_id: true,
      },
    });
    if (!conv) throw new NotFoundException("Conversation not found");
    if (conv.landlord_user_id !== currentUser.sub) {
      throw new ForbiddenException("Conversation does not belong to you");
    }
    if (conv.room_id !== doc.room_id || conv.tenant_id !== doc.tenant_id) {
      throw new BadRequestException("Conversation does not match this contract’s room or tenant");
    }

    const preview =
      previewFromHtml(doc.content) ||
      (doc.file_url ? "Attached contract file" : "Contract");

    const msg = await this.prisma.$transaction(async (tx) => {
      await tx.contractDocument.update({
        where: { id: doc.id },
        data: {
          status: ContractDocumentStatus.SENT,
          conversation_id: conv.id,
        },
      });
      const m = await tx.message.create({
        data: {
          conversation_id: conv.id,
          sender_id: currentUser.sub,
          type: MessageType.CONTRACT,
          body: JSON.stringify({
            kind: "contract",
            contractDocumentId: doc.id,
            preview,
          }),
          contract_document_id: doc.id,
        },
      });
      await tx.conversation.update({
        where: { id: conv.id },
        data: { last_message_at: m.created_at },
      });
      return tx.message.findUnique({
        where: { id: m.id },
        include: {
          offer: true,
          contractDocument: {
            select: {
              id: true,
              status: true,
              deposit_amount: true,
              deposit_paid: true,
              content: true,
              file_url: true,
            },
          },
        },
      });
    });

    if (!msg) throw new BadRequestException("Failed to create message");
    const out = this.chatService.serializeMessage(msg);
    this.chatService.publishMessage(conv.id, out);
    void this.chatService.notifyChatPeerContract(conv.id, currentUser.sub, preview);

    return { data: { documentId: doc.id, message: out } };
  }

  async accept(currentUser: RequestUser, id: string) {
    if (currentUser.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can accept");
    }

    const doc = await this.prisma.contractDocument.findUnique({
      where: { id },
      include: { landlord: { select: { user_id: true } } },
    });
    if (!doc) throw new NotFoundException("Contract document not found");
    if (doc.tenant_id !== currentUser.sub) {
      throw new ForbiddenException("Not your contract document");
    }
    if (doc.status !== ContractDocumentStatus.SENT) {
      throw new BadRequestException("Contract is not waiting for your response");
    }
    if (doc.signed_contract_id) {
      throw new BadRequestException("Already accepted");
    }

    const start = doc.start_date ?? new Date();
    const end = doc.end_date ?? addYears(start, 1);

    const landlordUser: RequestUser = { sub: doc.landlord.user_id, role: Role.LANDLORD };
    const { data: lease } = await this.contractsService.create(landlordUser, {
      roomId: doc.room_id,
      tenantId: doc.tenant_id,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      depositAmount: doc.deposit_amount,
    });

    await this.prisma.contractDocument.update({
      where: { id },
      data: {
        status: ContractDocumentStatus.ACCEPTED,
        signed_contract_id: lease.id,
      },
    });

    const msg = await this.prisma.message.findFirst({
      where: { contract_document_id: id },
      include: {
        offer: true,
        contractDocument: {
          select: {
            id: true,
            status: true,
            deposit_amount: true,
            deposit_paid: true,
            content: true,
            file_url: true,
          },
        },
      },
    });
    if (msg?.conversation_id) {
      this.chatService.publishMessage(msg.conversation_id, this.chatService.serializeMessage(msg));
    }

    return {
      data: {
        documentId: id,
        leaseContractId: lease.id,
        requiresDepositPayment: doc.deposit_amount > 0 && !doc.deposit_paid,
      },
    };
  }

  async reject(currentUser: RequestUser, id: string) {
    if (currentUser.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can reject");
    }

    const doc = await this.prisma.contractDocument.findUnique({ where: { id } });
    if (!doc) throw new NotFoundException("Contract document not found");
    if (doc.tenant_id !== currentUser.sub) {
      throw new ForbiddenException("Not your contract document");
    }
    if (doc.status !== ContractDocumentStatus.SENT) {
      throw new BadRequestException("Contract is not waiting for your response");
    }

    await this.prisma.contractDocument.update({
      where: { id },
      data: { status: ContractDocumentStatus.REJECTED },
    });

    const msg = await this.prisma.message.findFirst({
      where: { contract_document_id: id },
      include: {
        offer: true,
        contractDocument: {
          select: {
            id: true,
            status: true,
            deposit_amount: true,
            deposit_paid: true,
            content: true,
            file_url: true,
          },
        },
      },
    });
    if (msg?.conversation_id) {
      this.chatService.publishMessage(msg.conversation_id, this.chatService.serializeMessage(msg));
    }

    return { data: { documentId: id, status: "rejected" } };
  }
}
