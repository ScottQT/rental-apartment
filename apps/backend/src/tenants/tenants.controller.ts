import { Controller, Get, Param, Query, Req, UnauthorizedException } from "@nestjs/common";
import { getUserFromHeaders } from "../common/http/request-user";
import { TenantsService } from "./tenants.service";
import { ListTenantsQueryDto } from "./dto/list-tenants-query.dto";

@Controller("/api/v1/tenants")
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get()
  list(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Query() query: ListTenantsQueryDto,
  ) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.tenantsService.list(currentUser, query);
  }

  @Get(":id")
  detail(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
  ) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.tenantsService.detail(currentUser, id);
  }
}

