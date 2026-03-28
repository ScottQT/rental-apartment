import { IsIn, IsOptional, IsString } from "class-validator";

export class ListTenantsQueryDto {
  @IsOptional()
  @IsString()
  propertyId?: string;

  @IsOptional()
  @IsString()
  roomId?: string;

  @IsOptional()
  @IsIn(["active", "inactive", "blocked"])
  status?: "active" | "inactive" | "blocked";

  @IsOptional()
  @IsIn(["true", "false"])
  debt?: "true" | "false";
}

