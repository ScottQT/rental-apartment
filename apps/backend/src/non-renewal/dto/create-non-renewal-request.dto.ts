import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateNonRenewalRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  tenantMessage?: string;
}
