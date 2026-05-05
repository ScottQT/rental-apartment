import {
  Controller,
  DefaultValuePipe,
  ForbiddenException,
  Get,
  ParseIntPipe,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { AdminService } from "./admin.service";

type ReqWithUser = { user?: { sub: string; role: Role } };

@ApiTags("admin")
@ApiBearerAuth()
@Controller("/api/v1/admin")
@UseGuards(RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("overview")
  @ApiOperation({ summary: "Admin: dashboard aggregates" })
  @Roles(Role.ADMIN)
  overview(@Req() req: ReqWithUser) {
    if (!req.user) throw new ForbiddenException("Missing user");
    return this.adminService.getOverview();
  }

  @Get("users")
  @ApiOperation({ summary: "Admin: paginated user list" })
  @Roles(Role.ADMIN)
  users(
    @Req() req: ReqWithUser,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    if (!req.user) throw new ForbiddenException("Missing user");
    return this.adminService.listUsers(page, limit);
  }
}
