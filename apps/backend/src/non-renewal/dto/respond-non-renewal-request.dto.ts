import { IsBoolean, IsOptional, IsString, MaxLength } from "class-validator";

export class RespondNonRenewalRequestDto {
  /** true = đồng ý ghi nhận không gia hạn; false = không đồng ý / cần trao đổi thêm */
  @IsBoolean()
  agreed!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  landlordNote?: string;
}
