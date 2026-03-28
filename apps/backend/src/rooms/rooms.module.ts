import { Module } from "@nestjs/common";
import { ActivitiesModule } from "../activities/activities.module";
import { LandlordsRepository } from "../landlords/landlords.repository";
import { RoomsController } from "./rooms.controller";
import { RoomsRepository } from "./rooms.repository";
import { RoomsService } from "./rooms.service";

@Module({
  imports: [ActivitiesModule],
  controllers: [RoomsController],
  providers: [LandlordsRepository, RoomsRepository, RoomsService],
  exports: [RoomsRepository],
})
export class RoomsModule {}

