import { Type } from "class-transformer";
import { IsDateString, IsString, MinLength } from "class-validator";

export class CreateBookingDto {
  @IsString()
  @MinLength(3)
  roomId!: string;

  @IsDateString()
  bookingDate!: string;
}

