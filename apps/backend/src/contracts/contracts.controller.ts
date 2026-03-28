import { Body, Controller, Param, Post, Req, UnauthorizedException } from "@nestjs/common";
import { getUserFromHeaders } from "../common/http/request-user";
import { ContractsService } from "./contracts.service";
import { CreateContractDto } from "./dto/create-contract.dto";

@Controller("/api/v1/contracts")
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  create(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Body() dto: CreateContractDto,
  ) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.contractsService.create(currentUser, dto);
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

