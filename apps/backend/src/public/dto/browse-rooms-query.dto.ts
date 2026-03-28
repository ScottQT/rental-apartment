import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator";

export class BrowseRoomsQueryDto {
  @IsOptional()
  @IsString()
  q?: string; // address/name search

  @IsOptional()
  @IsInt()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  minPeople?: number;

  @IsOptional()
  @IsIn(["available", "reserved", "occupied", "maintenance"])
  status?: "available" | "reserved" | "occupied" | "maintenance";
}

