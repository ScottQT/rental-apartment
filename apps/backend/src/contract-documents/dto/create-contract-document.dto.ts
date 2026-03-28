import { Type } from "class-transformer";
import { IsInt, IsISO8601, IsOptional, IsString, IsUUID, MaxLength, Min } from "class-validator";

export class CreateContractDocumentDto {
  @IsUUID()
  roomId!: string;

  @IsUUID()
  tenantId!: string;

  @IsOptional()
  @IsUUID()
  templateId?: string;

  /** HTML body when starting from scratch or overriding template */
  @IsOptional()
  @IsString()
  @MaxLength(500_000)
  content?: string;

  /** After uploading PDF contract */
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  fileUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  depositAmount?: number;

  @IsOptional()
  @IsISO8601()
  startDate?: string;

  @IsOptional()
  @IsISO8601()
  endDate?: string;
}
