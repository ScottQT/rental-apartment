import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { ChatService } from "./chat.service";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { SendMessageDto } from "./dto/send-message.dto";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/chat")
@UseGuards(RolesGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get("conversations")
  @Roles(Role.LANDLORD, Role.TENANT, Role.ADMIN)
  listConversations(@Req() req: RequestWithUser) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.listConversations(req.user.sub);
  }

  @Post("conversations")
  @Roles(Role.LANDLORD, Role.TENANT, Role.ADMIN)
  createConversation(@Req() req: RequestWithUser, @Body() dto: CreateConversationDto) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.getOrCreateConversation(req.user, dto.roomId, dto.tenantId);
  }

  @Get("conversations/:conversationId/messages")
  @Roles(Role.LANDLORD, Role.TENANT, Role.ADMIN)
  getMessages(
    @Req() req: RequestWithUser,
    @Param("conversationId") conversationId: string,
    @Query("limit") limit?: string,
    @Query("before") before?: string,
  ) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    const n = limit ? Number.parseInt(limit, 10) : 50;
    return this.chatService.getMessages(conversationId, req.user.sub, Number.isFinite(n) ? n : 50, before);
  }

  @Post("conversations/:conversationId/messages")
  @Roles(Role.LANDLORD, Role.TENANT, Role.ADMIN)
  postMessage(
    @Req() req: RequestWithUser,
    @Param("conversationId") conversationId: string,
    @Body() dto: SendMessageDto,
  ) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.sendMessage(conversationId, req.user.sub, dto);
  }

  @Post("conversations/:conversationId/read")
  @Roles(Role.LANDLORD, Role.TENANT, Role.ADMIN)
  markRead(@Req() req: RequestWithUser, @Param("conversationId") conversationId: string) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.markRead(conversationId, req.user.sub);
  }
}
