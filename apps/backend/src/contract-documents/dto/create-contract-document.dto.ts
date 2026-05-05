import { Transform, Type } from "class-transformer";
import { IsInt, IsISO8601, IsOptional, IsString, MaxLength, Min } from "class-validator";
import { IsPrismaId } from "../../common/validators/is-prisma-id.decorator";

export class CreateContractDocumentDto {
  @IsPrismaId()
  roomId!: string;

  @IsPrismaId()
  tenantId!: string;

  @Transform(({ value }) => (value === "" || value === null ? undefined : value))
  @IsOptional()
  @IsPrismaId()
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
