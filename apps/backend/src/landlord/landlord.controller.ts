import { Controller, Get, Query, Req, UnauthorizedException } from "@nestjs/common";
import { getUserFromHeaders } from "../common/http/request-user";
import { TreeQueryDto } from "./dto/tree-query.dto";
import { LandlordService } from "./landlord.service";

@Controller("/api/v1/landlord")
export class LandlordController {
  constructor(private readonly landlordService: LandlordService) {}

  @Get("tree")
  tree(@Req() req: { headers: Record<string, string | string[] | undefined> }, @Query() query: TreeQueryDto) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.landlordService.tree(currentUser, query);
  }
}

