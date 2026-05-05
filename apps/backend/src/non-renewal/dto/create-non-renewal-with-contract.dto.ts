import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

/** Body cho POST /api/v1/non-renewal-requests/submit */
export class CreateNonRenewalWithContractDto {
  @IsString()
  @MinLength(8)
  contractId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  tenantMessage?: string;
}
