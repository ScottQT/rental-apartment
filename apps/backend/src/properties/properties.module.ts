import { Module } from "@nestjs/common";
import { ActivitiesModule } from "../activities/activities.module";
import { LandlordsRepository } from "../landlords/landlords.repository";
import { PropertiesController } from "./properties.controller";
import { PropertiesRepository } from "./properties.repository";
import { PropertiesService } from "./properties.service";

@Module({
  imports: [ActivitiesModule],
  controllers: [PropertiesController],
  providers: [LandlordsRepository, PropertiesRepository, PropertiesService],
})
export class PropertiesModule {}

