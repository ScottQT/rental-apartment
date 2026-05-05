import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { NonRenewalService } from "./non-renewal.service";
import { CreateNonRenewalWithContractDto } from "./dto/create-non-renewal-with-contract.dto";
import { RespondNonRenewalRequestDto } from "./dto/respond-non-renewal-request.dto";

type ReqWithUser = { user?: { sub: string; role: Role } };

@ApiTags("non-renewal-requests")
@ApiBearerAuth()
@Controller("/api/v1/non-renewal-requests")
@UseGuards(RolesGuard)
export class NonRenewalController {
  constructor(private readonly service: NonRenewalService) {}

  /** Express 5 + Nest 11: @Post() rỗng có thể không match — dùng segment cố định. */
  @Post("submit")
  @ApiOperation({ summary: "Tenant: submit non-renewal request (body.contractId)" })
  @Roles(Role.TENANT)
  create(
    @Req() req: ReqWithUser,
    @Body() dto: CreateNonRenewalWithContractDto,
  ) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.service.createRequest(user, dto.contractId, dto.tenantMessage);
  }

  @Get("mine")
  @ApiOperation({ summary: "Tenant: list my non-renewal requests" })
  @Roles(Role.TENANT)
  listMine(@Req() req: ReqWithUser) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.service.listMine(user);
  }

  @Get("inbox")
  @ApiOperation({ summary: "Landlord/Admin: non-renewal inbox" })
  @Roles(Role.LANDLORD, Role.ADMIN)
  inbox(@Req() req: ReqWithUser) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.service.listInbox(user);
  }

  @Post(":id/respond")
  @ApiOperation({ summary: "Landlord/Admin: agree or decline + optional note" })
  @ApiParam({ name: "id", description: "Non-renewal request id" })
  @Roles(Role.LANDLORD, Role.ADMIN)
  respond(
    @Req() req: ReqWithUser,
    @Param("id") id: string,
    @Body() dto: RespondNonRenewalRequestDto,
  ) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.service.respond(user, id, dto.agreed, dto.landlordNote);
  }
}
