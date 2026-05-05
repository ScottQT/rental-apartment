import { Module } from "@nestjs/common";
import { ActivitiesModule } from "../activities/activities.module";
import { NonRenewalModule } from "../non-renewal/non-renewal.module";
import { ContractsController } from "./contracts.controller";
import { ContractsService } from "./contracts.service";

@Module({
  imports: [ActivitiesModule, NonRenewalModule],
  controllers: [ContractsController],
  providers: [ContractsService],
  exports: [ContractsService],
})
export class ContractsModule {}

