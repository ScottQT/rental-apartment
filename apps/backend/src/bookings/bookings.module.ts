import { Module } from "@nestjs/common";
import { LandlordsRepository } from "../landlords/landlords.repository";
import { RoomsModule } from "../rooms/rooms.module";
import { BookingsController } from "./bookings.controller";
import { BookingsExpiryJob } from "./bookings-expiry.job";
import { BookingsRepository } from "./bookings.repository";
import { BookingsService } from "./bookings.service";

@Module({
  imports: [RoomsModule],
  controllers: [BookingsController],
  providers: [
    BookingsRepository,
    BookingsService,
    BookingsExpiryJob,
    LandlordsRepository,
  ],
})
export class BookingsModule {}

