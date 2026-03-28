import { Controller, Get, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { RevenueService } from "./revenue.service";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/revenue")
@UseGuards(RolesGuard)
export class RevenueController {
  constructor(private readonly revenueService: RevenueService) {}

  @Get("monthly")
  @Roles(Role.LANDLORD)
  monthly(@Req() req: RequestWithUser) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.revenueService.monthlySummary(req.user);
  }
}
