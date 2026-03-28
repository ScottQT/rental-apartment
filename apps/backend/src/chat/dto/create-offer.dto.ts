import { Type } from "class-transformer";
import { IsInt, IsString, Min } from "class-validator";

export class CreateOfferDto {
  @IsString()
  conversationId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  price!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  deposit!: number;
}
