import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  ContractDocumentStatus,
  ContractStatus,
  MessageType,
  OfferStatus,
  Prisma,
} from "@prisma/client";
import { ContractsService } from "../contracts/contracts.service";
import type { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { PrismaService } from "../prisma/prisma.service";
import { ChatGateway } from "./chat.gateway";
import type { SendMessageDto } from "./dto/send-message.dto";

function addYears(d: Date, y: number) {
  const x = new Date(d);
  x.setFullYear(x.getFullYear() + y);
  return x;
}

/** Include on Message / nested include for offer rows in chat. */
const OFFER_REL_FOR_MESSAGE = {
  select: {
    id: true,
    price: true,
    deposit: true,
    status: true,
    sender_id: true,
    lease_contract_id: true,
    leaseContract: {
      select: {
        id: true,
        deposit_amount: true,
        deposit_paid: true,
      },
    },
  },
} as const;

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly contractsService: ContractsService,
    @Inject(forwardRef(() => ChatGateway))
    private readonly gateway: ChatGateway,
  ) {}

  roomName(conversationId: string) {
    return `conv:${conversationId}`;
  }

  /** When a new Conversation row is created, notify the other party and let their client refetch the list. */
  private async notifyPeerNewChatThread(
    peerUserId: string,
    currentUser: RequestUser,
    tenantId: string,
    landlordUserId: string,
    roomId: string,
  ) {
    try {
      const [room, tenantUser, landlordUser] = await Promise.all([
        this.prisma.room.findUnique({
          where: { id: roomId },
          select: { name: true, property: { select: { name: true } } },
        }),
        this.prisma.user.findUnique({ where: { id: tenantId }, select: { email: true, phone: true } }),
        this.prisma.user.findUnique({ where: { id: landlordUserId }, select: { email: true, phone: true } }),
      ]);
      if (!room) return;
      const initiatorLabel =
        currentUser.sub === tenantId
          ? (tenantUser?.email ?? tenantUser?.phone ?? "Tenant")
          : (landlordUser?.email ?? landlordUser?.phone ?? "Landlord");
      const place = `${room.property.name} · ${room.name}`;
      await this.prisma.notification.create({
        data: {
          user_id: peerUserId,
          title: "New chat conversation",
          body: `${initiatorLabel} started a conversation about ${place}.`.slice(0, 500),
        },
      });
    } catch {
      /* non-blocking */
    }
  }

  /** In-app notification row for the other participant (landlord sees tenant messages and vice versa). */
  private async notifyChatPeer(
    conversationId: string,
    senderId: string,
    body: string | null,
    type: MessageType,
  ) {
    try {
      const c = await this.prisma.conversation.findUnique({
        where: { id: conversationId },
        select: {
          tenant_id: true,
          landlord_user_id: true,
          room: { select: { name: true, property: { select: { name: true } } } },
        },
      });
      if (!c) return;
      const recipientId = senderId === c.tenant_id ? c.landlord_user_id : c.tenant_id;
      let preview =
        type === MessageType.IMAGE
          ? "📷 Image"
          : type === MessageType.OFFER
            ? "💬 Offer"
            : type === MessageType.CONTRACT
              ? "📄 Contract"
              : (body ?? "").trim().slice(0, 200);
      if (!preview) preview = "New message";
      const place = `${c.room.property.name} · ${c.room.name}`;
      const text = `${place}: ${preview}`.slice(0, 500);
      await this.prisma.notification.create({
        data: {
          user_id: recipientId,
          title: "New chat message",
          body: text,
        },
      });
    } catch {
      /* non-blocking */
    }
  }

  async assertParticipant(conversationId: string, userId: string) {
    const c = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { tenant_id: true, landlord_user_id: true },
    });
    if (!c) throw new NotFoundException("Conversation not found");
    if (c.tenant_id !== userId && c.landlord_user_id !== userId) {
      throw new ForbiddenException("Not a participant");
    }
    return c;
  }

  /** Used by WebSocket to push events to both sides without requiring each client to join the conv room. */
  async getParticipantUserIds(conversationId: string) {
    return this.prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { tenant_id: true, landlord_user_id: true },
    });
  }

  async getOrCreateConversation(currentUser: RequestUser, roomId: string, tenantIdParam?: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      select: {
        id: true,
        name: true,
        property: {
          select: {
            landlord: { select: { user_id: true } },
          },
        },
      },
    });
    if (!room) throw new NotFoundException("Room not found");

    const landlordUserId = room.property.landlord.user_id;

    let tenantId: string;
    if (currentUser.role === Role.TENANT) {
      tenantId = currentUser.sub;
    } else if (currentUser.role === Role.LANDLORD || currentUser.role === Role.ADMIN) {
      if (!tenantIdParam) {
        throw new BadRequestException("tenantId is required for landlord");
      }
      if (landlordUserId !== currentUser.sub) {
        throw new ForbiddenException("Room does not belong to you");
      }
      tenantId = tenantIdParam;
    } else {
      throw new ForbiddenException("Invalid role");
    }

    if (landlordUserId === tenantId) {
      throw new BadRequestException("Invalid participants");
    }

    const existing = await this.prisma.conversation.findFirst({
      where: {
        room_id: roomId,
        tenant_id: tenantId,
        landlord_user_id: landlordUserId,
      },
      select: { id: true, room_id: true, tenant_id: true, landlord_user_id: true },
    });
    if (existing) {
      return { data: existing };
    }

    try {
      const created = await this.prisma.conversation.create({
        data: {
          room_id: roomId,
          tenant_id: tenantId,
          landlord_user_id: landlordUserId,
        },
        select: { id: true, room_id: true, tenant_id: true, landlord_user_id: true },
      });
      const peerUserId = currentUser.sub === tenantId ? landlordUserId : tenantId;
      void this.notifyPeerNewChatThread(peerUserId, currentUser, tenantId, landlordUserId, roomId);
      this.gateway.emitConversationListRefresh(peerUserId);
      return { data: created };
    } catch (e: unknown) {
      if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
        const again = await this.prisma.conversation.findFirst({
          where: {
            room_id: roomId,
            tenant_id: tenantId,
            landlord_user_id: landlordUserId,
          },
          select: { id: true, room_id: true, tenant_id: true, landlord_user_id: true },
        });
        if (again) return { data: again };
      }
      throw e;
    }
  }

  /** All conversations the user participates in (for WebSocket room joins). */
  async listConversationIdsForUser(userId: string): Promise<string[]> {
    const rows = await this.prisma.conversation.findMany({
      where: {
        OR: [{ tenant_id: userId }, { landlord_user_id: userId }],
      },
      select: { id: true },
    });
    return rows.map((r) => r.id);
  }

  async listConversations(userId: string) {
    const rows = await this.prisma.conversation.findMany({
      where: {
        OR: [{ tenant_id: userId }, { landlord_user_id: userId }],
      },
      orderBy: { last_message_at: "desc" },
      take: 100,
      select: {
        id: true,
        last_message_at: true,
        tenant_id: true,
        landlord_user_id: true,
        room: {
          select: {
            id: true,
            name: true,
            property: { select: { id: true, name: true } },
          },
        },
        tenant: { select: { id: true, email: true, phone: true } },
        landlord: { select: { id: true, email: true, phone: true } },
        messages: {
          orderBy: { created_at: "desc" },
          take: 1,
          select: {
            id: true,
            type: true,
            body: true,
            created_at: true,
            sender_id: true,
          },
        },
      },
    });

    const data = rows.map((r) => {
      const peer =
        r.tenant_id === userId
          ? r.landlord
          : r.tenant;
      const peerLabel = peer.email ?? peer.phone ?? "User";
      const last = r.messages[0];
      let preview = "";
      if (last) {
        if (last.type === MessageType.OFFER) preview = "💬 Offer";
        else if (last.type === MessageType.IMAGE) preview = "📷 Image";
        else if (last.type === MessageType.CONTRACT) preview = "📄 Contract";
        else preview = (last.body ?? "").slice(0, 120);
      }
      return {
        id: r.id,
        room: r.room,
        peer: { id: peer.id, label: peerLabel },
        lastMessage: last
          ? {
              id: last.id,
              preview,
              createdAt: last.created_at.toISOString(),
              senderId: last.sender_id,
            }
          : null,
        unread: 0,
      };
    });

    return { data };
  }

  async getMessages(conversationId: string, userId: string, limit = 50, before?: string) {
    await this.assertParticipant(conversationId, userId);
    const take = Math.min(Math.max(limit, 1), 100);
    const where: Prisma.MessageWhereInput = { conversation_id: conversationId };
    if (before) {
      const d = new Date(before);
      if (!Number.isNaN(d.getTime())) {
        where.created_at = { lt: d };
      }
    }

    const messages = await this.prisma.message.findMany({
      where,
      orderBy: { created_at: "desc" },
      take,
      select: {
        id: true,
        conversation_id: true,
        sender_id: true,
        type: true,
        body: true,
        image_url: true,
        offer_id: true,
        contract_document_id: true,
        client_id: true,
        created_at: true,
        offer: OFFER_REL_FOR_MESSAGE,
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

    const serialized = messages.reverse().map((m) => this.serializeMessage(m));
    return { data: serialized };
  }

  serializeMessage(m: {
    id: string;
    conversation_id: string;
    sender_id: string;
    type: MessageType;
    body: string | null;
    image_url: string | null;
    offer_id: string | null;
    contract_document_id: string | null;
    client_id: string | null;
    created_at: Date;
    offer: {
      id: string;
      price: number;
      deposit: number;
      status: OfferStatus;
      sender_id: string;
      lease_contract_id: string | null;
      leaseContract?: {
        id: string;
        deposit_amount: number;
        deposit_paid: boolean;
      } | null;
    } | null;
    contractDocument: {
      id: string;
      status: ContractDocumentStatus;
      deposit_amount: number;
      deposit_paid: boolean;
      content: string | null;
      file_url: string | null;
    } | null;
  }) {
    let contractPreview = "";
    let parsedBody: { preview?: string; contractDocumentId?: string } | null = null;
    if (m.type === MessageType.CONTRACT && m.body) {
      try {
        parsedBody = JSON.parse(m.body) as { preview?: string; contractDocumentId?: string };
        contractPreview = (parsedBody.preview ?? "").slice(0, 300);
      } catch {
        parsedBody = null;
        contractPreview = "";
      }
    }
    const contractId = m.contractDocument?.id ?? parsedBody?.contractDocumentId ?? null;
    return {
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      type: m.type,
      body: m.body,
      imageUrl: m.image_url,
      offerId: m.offer_id,
      contractDocumentId: m.contract_document_id,
      clientId: m.client_id,
      createdAt: m.created_at.toISOString(),
      offer: m.offer
        ? (() => {
            const leaseId = m.offer.lease_contract_id;
            const depositAmt =
              m.offer.leaseContract?.deposit_amount ??
              (leaseId && m.offer.status === OfferStatus.ACCEPTED ? m.offer.deposit : 0);
            const depositPaid = m.offer.leaseContract?.deposit_paid ?? false;
            return {
              id: m.offer.id,
              price: m.offer.price,
              deposit: m.offer.deposit,
              status: m.offer.status.toLowerCase(),
              senderId: m.offer.sender_id,
              leaseContractId: leaseId,
              requiresDepositPayment: Boolean(leaseId && depositAmt > 0 && !depositPaid),
            };
          })()
        : null,
      contract:
        m.contractDocument || contractId
          ? {
              id: (contractId ?? m.contractDocument?.id) as string,
              status: m.contractDocument
                ? m.contractDocument.status.toLowerCase()
                : "sent",
              depositAmount: m.contractDocument?.deposit_amount ?? 0,
              depositPaid: m.contractDocument?.deposit_paid ?? false,
              preview: contractPreview,
              hasFile: Boolean(m.contractDocument?.file_url?.trim()),
            }
          : null,
    };
  }

  publishMessage(conversationId: string, payload: unknown) {
    this.gateway.emitReceiveMessage(conversationId, payload);
  }

  notifyChatPeerContract(conversationId: string, senderId: string, preview: string) {
    const text = preview.trim() || "Contract";
    return this.notifyChatPeer(conversationId, senderId, `📄 ${text}`.slice(0, 200), MessageType.CONTRACT);
  }

  async sendMessage(conversationId: string, senderId: string, dto: SendMessageDto) {
    await this.assertParticipant(conversationId, senderId);

    if (dto.type === MessageType.TEXT) {
      if (!dto.body?.trim()) throw new BadRequestException("Empty message");
    } else if (dto.type === MessageType.IMAGE) {
      if (!dto.image_url?.trim()) throw new BadRequestException("Missing image_url");
    } else if (dto.type === MessageType.OFFER) {
      throw new BadRequestException("Use POST /api/v1/offers to send an offer");
    } else if (dto.type === MessageType.CONTRACT) {
      throw new BadRequestException("Use contract document send API to share a contract");
    }

    try {
      const msg = await this.prisma.message.create({
        data: {
          conversation_id: conversationId,
          sender_id: senderId,
          type: dto.type,
          body: dto.body?.trim() || null,
          image_url: dto.image_url ?? null,
          client_id: dto.client_id ?? null,
        },
        include: {
          offer: OFFER_REL_FOR_MESSAGE,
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

      await this.prisma.conversation.update({
        where: { id: conversationId },
        data: { last_message_at: msg.created_at },
      });

      const out = this.serializeMessage(msg);
      this.gateway.emitReceiveMessage(conversationId, out);
      void this.notifyChatPeer(conversationId, senderId, msg.body, msg.type);
      return { data: out };
    } catch (e: unknown) {
      if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
        if (dto.client_id) {
          const existing = await this.prisma.message.findFirst({
            where: { conversation_id: conversationId, client_id: dto.client_id },
            include: {
              offer: OFFER_REL_FOR_MESSAGE,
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
          if (existing) return { data: this.serializeMessage(existing) };
        }
      }
      throw e;
    }
  }

  async createOffer(tenantId: string, conversationId: string, price: number, deposit: number) {
    const c = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      select: {
        tenant_id: true,
        landlord_user_id: true,
        room_id: true,
        room: { select: { name: true, property: { select: { name: true } } } },
      },
    });
    if (!c) throw new NotFoundException("Conversation not found");
    if (c.tenant_id !== tenantId) {
      throw new ForbiddenException("Only tenant can create an offer");
    }

    const acceptedDoc = await this.prisma.contractDocument.findFirst({
      where: {
        room_id: c.room_id,
        tenant_id: c.tenant_id,
        status: ContractDocumentStatus.ACCEPTED,
      },
      select: { id: true },
    });
    if (acceptedDoc) {
      throw new BadRequestException(
        "Rental contract has already been accepted; you cannot send a new price offer",
      );
    }

    const activeLease = await this.prisma.contract.findFirst({
      where: {
        room_id: c.room_id,
        tenant_id: c.tenant_id,
        status: ContractStatus.ACTIVE,
      },
      select: { id: true },
    });
    if (activeLease) {
      throw new BadRequestException("You already have an active lease for this room");
    }

    const createdMsg = await this.prisma.$transaction(async (tx) => {
      const o = await tx.offer.create({
        data: {
          conversation_id: conversationId,
          sender_id: tenantId,
          price,
          deposit,
          status: OfferStatus.PENDING,
        },
      });
      const msg = await tx.message.create({
        data: {
          conversation_id: conversationId,
          sender_id: tenantId,
          type: MessageType.OFFER,
          body: JSON.stringify({ kind: "offer", offerId: o.id }),
          offer_id: o.id,
        },
        include: {
          offer: OFFER_REL_FOR_MESSAGE,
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
      await tx.conversation.update({
        where: { id: conversationId },
        data: { last_message_at: msg.created_at },
      });
      return msg;
    });

    const out = this.serializeMessage(createdMsg);
    this.gateway.emitReceiveMessage(conversationId, out);
    try {
      const place = `${c.room.property.name} · ${c.room.name}`;
      await this.prisma.notification.create({
        data: {
          user_id: c.landlord_user_id,
          title: "New rent offer in chat",
          body: `A tenant sent a price offer for ${place}.`.slice(0, 500),
        },
      });
    } catch {
      /* non-blocking */
    }
    return { data: { message: out, offer: out.offer } };
  }

  async acceptOffer(offerId: string, landlordUserId: string) {
    const offer = await this.prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        conversation: {
          include: {
            room: true,
          },
        },
      },
    });
    if (!offer) throw new NotFoundException("Offer not found");
    if (offer.conversation.landlord_user_id !== landlordUserId) {
      throw new ForbiddenException("Only landlord can accept");
    }
    if (offer.status !== OfferStatus.PENDING) {
      throw new BadRequestException("Offer is not pending");
    }

    const conv = offer.conversation;
    const conversationId = offer.conversation_id;
    const start = new Date();
    const end = addYears(start, 1);

    const landlordUser: RequestUser = { sub: landlordUserId, role: Role.LANDLORD };

    const { data: lease } = await this.contractsService.create(landlordUser, {
      roomId: conv.room_id,
      tenantId: conv.tenant_id,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      depositAmount: offer.deposit,
    });

    const requiresDepositPayment = offer.deposit > 0;

    await this.prisma.$transaction([
      this.prisma.offer.update({
        where: { id: offerId },
        data: {
          status: OfferStatus.ACCEPTED,
          lease_contract_id: lease.id,
        },
      }),
      this.prisma.room.update({
        where: { id: conv.room_id },
        data: { base_price: offer.price, deposit_amount: offer.deposit },
      }),
    ]);

    await this.prisma.notification.createMany({
      data: [
        {
          user_id: conv.tenant_id,
          title: "Offer accepted",
          body: requiresDepositPayment
            ? "Your rent offer was accepted. Please pay the contract deposit in chat."
            : "Your rent offer was accepted and a contract was created.",
        },
        {
          user_id: landlordUserId,
          title: "Offer accepted",
          body: requiresDepositPayment
            ? "You accepted a rent offer. Tenant should pay the deposit next."
            : "You accepted a rent offer; contract created.",
        },
      ],
    });

    const updated = await this.prisma.message.findFirst({
      where: { offer_id: offerId },
      include: {
        offer: OFFER_REL_FOR_MESSAGE,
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

    this.gateway.emitOfferUpdated(conversationId, offerId, "accepted");
    if (updated) {
      this.gateway.emitReceiveMessage(conversationId, this.serializeMessage(updated));
    }

    return {
      data: {
        offerId,
        status: "accepted",
        leaseContractId: lease.id,
        requiresDepositPayment,
        message: updated ? this.serializeMessage(updated) : null,
      },
    };
  }

  async rejectOffer(offerId: string, landlordUserId: string) {
    const offer = await this.prisma.offer.findUnique({
      where: { id: offerId },
      include: { conversation: true },
    });
    if (!offer) throw new NotFoundException("Offer not found");
    if (offer.conversation.landlord_user_id !== landlordUserId) {
      throw new ForbiddenException("Only landlord can reject");
    }
    if (offer.status !== OfferStatus.PENDING) {
      throw new BadRequestException("Offer is not pending");
    }

    await this.prisma.offer.update({
      where: { id: offerId },
      data: { status: OfferStatus.REJECTED },
    });

    const msg = await this.prisma.message.findFirst({
      where: { offer_id: offerId },
      include: {
        offer: OFFER_REL_FOR_MESSAGE,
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

    const cid = offer.conversation_id;
    if (msg) {
      this.gateway.emitReceiveMessage(cid, this.serializeMessage(msg));
    }
    this.gateway.emitOfferUpdated(cid, offerId, "rejected");

    return { data: { offerId, status: "rejected" } };
  }

  async markRead(conversationId: string, userId: string) {
    const c = await this.assertParticipant(conversationId, userId);
    const now = new Date();
    if (c.tenant_id === userId) {
      await this.prisma.conversation.update({
        where: { id: conversationId },
        data: { tenant_last_read_at: now },
      });
    } else {
      await this.prisma.conversation.update({
        where: { id: conversationId },
        data: { landlord_last_read_at: now },
      });
    }
    this.gateway.emitMessageRead(conversationId, userId, now.toISOString());
    return { ok: true };
  }

  getUserFromSocket(userId: string, role: string): RequestUser | null {
    const r = (role ?? "").toUpperCase();
    if (!userId || !Object.values(Role).includes(r as Role)) return null;
    return { sub: userId, role: r as Role };
  }
}

