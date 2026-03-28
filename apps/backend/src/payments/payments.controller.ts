import { Body, Controller, Post, Req, UnauthorizedException } from "@nestjs/common";
import { getUserFromHeaders } from "../common/http/request-user";
import { PayDepositDto } from "./dto/pay-deposit.dto";
import { PaymentsService } from "./payments.service";

@Controller("/api/v1/payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post("deposit")
  deposit(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Body() dto: PayDepositDto,
  ) {
    const currentUser = getUserFromHeaders(req.headers);
    if (!currentUser) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return this.paymentsService.payDeposit(currentUser, dto);
  }
}
