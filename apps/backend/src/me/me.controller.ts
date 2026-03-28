import { Controller, ForbiddenException, Get, Req, UseGuards } from "@nestjs/common";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { Role } from "../common/auth/roles";
import { MeService } from "./me.service";

type ReqWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/me")
@UseGuards(RolesGuard)
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get("notifications")
  @Roles(Role.TENANT, Role.LANDLORD, Role.ADMIN)
  notifications(@Req() req: ReqWithUser) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.meService.listNotifications(user);
  }

  @Get("tenant-home")
  @Roles(Role.TENANT)
  tenantHome(@Req() req: ReqWithUser) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.meService.tenantHome(user);
  }
}
