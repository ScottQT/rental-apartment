import { IsDateString, IsInt, IsOptional, IsString, Min } from "class-validator";

export class CreateContractDto {
  @IsString()
  roomId!: string;

  @IsString()
  tenantId!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsInt()
  @Min(0)
  depositAmount!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxPeople?: number;
}

