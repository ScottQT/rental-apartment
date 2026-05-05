import { IsEnum, IsOptional } from "class-validator";
import { PaymentMethod } from "@prisma/client";
import { IsPrismaId } from "../../common/validators/is-prisma-id.decorator";

export class PayDepositDto {
  /** Cọc theo hợp đồng tài liệu (chat) */
  @IsOptional()
  @IsPrismaId()
  contractDocumentId?: string;

  /** Cọc theo hợp đồng thuê tạo sau khi chấp nhận đề xuất giá */
  @IsOptional()
  @IsPrismaId()
  leaseContractId?: string;

  @IsEnum(PaymentMethod)
  method!: PaymentMethod;
}
