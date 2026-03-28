import { IsEnum } from "class-validator";
import { PaymentMethod } from "@prisma/client";

export class PayInvoiceDto {
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;
}
