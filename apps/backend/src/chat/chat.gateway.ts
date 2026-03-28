import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { forwardRef, Inject, Logger } from "@nestjs/common";
import { ChatService } from "./chat.service";
import type { SendMessageDto } from "./dto/send-message.dto";

const socketCorsOrigins = [
  "http://localhost:3000",
  "http://localhost:3002",
  "http://localhost:3003",
  ...(process.env.FRONTEND_ORIGINS?.split(",")
    .map((s) => s.trim())
    .filter(Boolean) ?? []),
];

@WebSocketGateway({
  namespace: "/chat",
  cors: {
    origin: socketCorsOrigins,
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    @Inject(forwardRef(() => ChatService))
    private readonly chatService: ChatService,
  ) {}

  private userRoom(userId: string) {
    return `user:${userId}`;
  }

  /** Put every connected socket for both participants into conv:${id}, then a single emit reaches both sides (incl. brand-new threads). */
  private async ensureParticipantSocketsJoinedConversation(conversationId: string) {
    const ids = await this.chatService.getParticipantUserIds(conversationId);
    if (!ids) return;
    const convRoom = this.chatService.roomName(conversationId);
    for (const uid of [ids.tenant_id, ids.landlord_user_id]) {
      try {
        const sockets = await this.server.in(this.userRoom(uid)).fetchSockets();
        for (const s of sockets) {
          await s.join(convRoom);
        }
      } catch (err: unknown) {
        this.logger.warn(`ensureParticipantSocketsJoinedConversation: ${err instanceof Error ? err.message : err}`);
      }
    }
  }

  private emitToConversationRoomAfterEnsure(conversationId: string, event: string, data: unknown) {
    void this.ensureParticipantSocketsJoinedConversation(conversationId).then(() => {
      this.server.to(this.chatService.roomName(conversationId)).emit(event, data);
    });
  }

  async handleConnection(client: Socket) {
    const userId = typeof client.handshake.query.userId === "string" ? client.handshake.query.userId : "";
    const role = typeof client.handshake.query.role === "string" ? client.handshake.query.role : "";
    if (!userId || !role) {
      this.logger.warn("Socket connected without userId/role");
      client.disconnect();
      return;
    }
    client.data.userId = userId;
    client.data.role = role;
    await client.join(this.userRoom(userId));
    try {
      const ids = await this.chatService.listConversationIdsForUser(userId);
      for (const id of ids) {
        await client.join(this.chatService.roomName(id));
      }
    } catch (err: unknown) {
      this.logger.warn(`handleConnection join conv rooms: ${err instanceof Error ? err.message : err}`);
    }
  }

  @SubscribeMessage("sync_conversation_rooms")
  async syncConversationRooms(@ConnectedSocket() client: Socket) {
    const userId = client.data.userId as string;
    try {
      const ids = await this.chatService.listConversationIdsForUser(userId);
      for (const id of ids) {
        await client.join(this.chatService.roomName(id));
      }
      return { ok: true, joined: ids.length };
    } catch {
      return { ok: false };
    }
  }

  @SubscribeMessage("join_conversation")
  async joinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { conversationId?: string },
  ) {
    const userId = client.data.userId as string;
    if (!body?.conversationId) return { ok: false, error: "conversationId required" };
    try {
      await this.chatService.assertParticipant(body.conversationId, userId);
      await client.join(this.chatService.roomName(body.conversationId));
      return { ok: true };
    } catch (e: unknown) {
      return { ok: false, error: e instanceof Error ? e.message : "Forbidden" };
    }
  }

  @SubscribeMessage("send_message")
  async sendMessageSocket(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { conversationId?: string } & SendMessageDto,
  ) {
    const userId = client.data.userId as string;
    if (!body?.conversationId) return { ok: false, error: "conversationId required" };
    try {
      const { conversationId, ...dto } = body;
      return await this.chatService.sendMessage(conversationId, userId, dto);
    } catch (e: unknown) {
      return { ok: false, error: e instanceof Error ? e.message : "Error" };
    }
  }

  @SubscribeMessage("typing")
  typing(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { conversationId?: string; typing?: boolean },
  ) {
    const userId = client.data.userId as string;
    if (!body?.conversationId) return;
    client.to(this.chatService.roomName(body.conversationId)).emit("user_typing", {
      conversationId: body.conversationId,
      userId,
      typing: Boolean(body.typing),
    });
  }

  @SubscribeMessage("message_read")
  async messageRead(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId?: string }) {
    const userId = client.data.userId as string;
    if (!body?.conversationId) return { ok: false };
    try {
      await this.chatService.markRead(body.conversationId, userId);
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  /** Tell one user to reload chat conversation list (e.g. peer just opened a new thread). */
  emitConversationListRefresh(userId: string) {
    this.server.to(this.userRoom(userId)).emit("conversation_list_refresh", { ok: true });
  }

  emitReceiveMessage(conversationId: string, payload: unknown) {
    this.emitToConversationRoomAfterEnsure(conversationId, "receive_message", payload);
  }

  emitOfferUpdated(conversationId: string, offerId: string, status: string) {
    this.emitToConversationRoomAfterEnsure(conversationId, "offer_updated", {
      conversationId,
      offerId,
      status,
    });
  }

  emitMessageRead(conversationId: string, userId: string, readAt: string) {
    this.emitToConversationRoomAfterEnsure(conversationId, "message_read", {
      conversationId,
      userId,
      readAt,
    });
  }
}
