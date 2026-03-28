import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { ActivitiesService } from "./activities.service";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/activities")
@UseGuards(RolesGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @Roles(Role.LANDLORD, Role.TENANT)
  list(@Req() req: RequestWithUser, @Query("limit") limitRaw?: string) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    const parsed =
      limitRaw !== undefined && limitRaw !== "" ? Number.parseInt(limitRaw, 10) : 10;
    const limit = Number.isFinite(parsed) ? parsed : 10;
    const capped = Math.min(Math.max(limit, 1), 50);
    return this.activitiesService.listForUser(req.user, capped);
  }
}
