import {
  Body,
  Controller,
  ForbiddenException,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { getUserFromHeaders } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { CreateNonRenewalRequestDto } from "../non-renewal/dto/create-non-renewal-request.dto";
import { NonRenewalService } from "../non-renewal/non-renewal.service";
import { ContractsService } from "./contracts.service";
import { CreateContractDto } from "./dto/create-contract.dto";

type ReqWithUser = { user?: { sub: string; role: Role } };

@ApiTags("contracts")
@ApiBearerAuth()
@Controller("/api/v1/contracts")
export class ContractsController {
  constructor(
    private readonly contractsService: ContractsService,
    private readonly nonRenewalService: NonRenewalService,
  ) {}

  @Post()
  create(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Body() dto: CreateContractDto,
  ) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.contractsService.create(currentUser, dto);
  }

  /** Đặt trước `:id/end` để path có literal segment được khớp ổn định. */
  @Post(":contractId/non-renewal-requests")
  @UseGuards(RolesGuard)
  @Roles(Role.TENANT)
  @ApiOperation({ summary: "Tenant: submit non-renewal request (path contractId)" })
  @ApiParam({ name: "contractId", description: "Active lease contract id" })
  createNonRenewalRequest(
    @Req() req: ReqWithUser,
    @Param("contractId") contractId: string,
    @Body() dto: CreateNonRenewalRequestDto,
  ) {
    const user = req.user;
    if (!user) throw new ForbiddenException("Missing user");
    return this.nonRenewalService.createRequest(user, contractId, dto.tenantMessage);
  }

  @Post(":id/end")
  end(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
  ) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.contractsService.end(currentUser, id);
  }
}

