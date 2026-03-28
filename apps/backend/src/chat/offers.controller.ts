import { Body, Controller, Param, Post, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { ChatService } from "./chat.service";
import { CreateOfferDto } from "./dto/create-offer.dto";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/offers")
@UseGuards(RolesGuard)
export class OffersController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @Roles(Role.TENANT)
  create(@Req() req: RequestWithUser, @Body() dto: CreateOfferDto) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.createOffer(req.user.sub, dto.conversationId, dto.price, dto.deposit);
  }

  @Post(":id/accept")
  @Roles(Role.LANDLORD, Role.ADMIN)
  accept(@Req() req: RequestWithUser, @Param("id") id: string) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.acceptOffer(id, req.user.sub);
  }

  @Post(":id/reject")
  @Roles(Role.LANDLORD, Role.ADMIN)
  reject(@Req() req: RequestWithUser, @Param("id") id: string) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.chatService.rejectOffer(id, req.user.sub);
  }
}
