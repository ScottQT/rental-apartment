import { IsEnum, IsUUID } from "class-validator";
import { PaymentMethod } from "@prisma/client";

export class PayDepositDto {
  @IsUUID()
  contractDocumentId!: string;

  @IsEnum(PaymentMethod)
  method!: PaymentMethod;
}
