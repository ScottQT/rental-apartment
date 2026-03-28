import { Body, Controller, Param, Post, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { CreateInvoiceDto } from "./dto/create-invoice.dto";
import { PayInvoiceDto } from "./dto/pay-invoice.dto";
import { InvoicesService } from "./invoices.service";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/invoices")
@UseGuards(RolesGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @Roles(Role.LANDLORD)
  create(@Req() req: RequestWithUser, @Body() dto: CreateInvoiceDto) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.invoicesService.create(req.user, dto);
  }

  @Post(":invoiceId/pay")
  @Roles(Role.TENANT)
  pay(
    @Req() req: RequestWithUser,
    @Param("invoiceId") invoiceId: string,
    @Body() dto: PayInvoiceDto,
  ) {
    if (!req.user) throw new UnauthorizedException("Missing user");
    return this.invoicesService.pay(req.user, invoiceId, dto);
  }
}
