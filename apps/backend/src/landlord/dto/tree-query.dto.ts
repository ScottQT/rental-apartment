import { IsIn, IsOptional, IsString } from "class-validator";

export class TreeQueryDto {
  @IsIn(["properties", "rooms", "tenants"])
  level!: "properties" | "rooms" | "tenants";

  @IsOptional()
  @IsString()
  propertyId?: string;

  @IsOptional()
  @IsString()
  roomId?: string;
}

