import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { ActivitiesModule } from "./activities/activities.module";
import { AuthModule } from "./auth/auth.module";
import { BookingsModule } from "./bookings/bookings.module";
import { ChatModule } from "./chat/chat.module";
import { ContractsModule } from "./contracts/contracts.module";
import { InvoicesModule } from "./invoices/invoices.module";
import { LandlordModule } from "./landlord/landlord.module";
import { PropertiesModule } from "./properties/properties.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PublicModule } from "./public/public.module";
import { RevenueModule } from "./revenue/revenue.module";
import { RoomsModule } from "./rooms/rooms.module";
import { UploadModule } from "./upload/upload.module";
import { TenantsModule } from "./tenants/tenants.module";
import { MeModule } from "./me/me.module";
import { ContractDocumentsModule } from "./contract-documents/contract-documents.module";
import { PaymentsModule } from "./payments/payments.module";
import { NonRenewalModule } from "./non-renewal/non-renewal.module";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AdminModule } from "./admin/admin.module";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    AdminModule,
    ActivitiesModule,
    RevenueModule,
    InvoicesModule,
    PropertiesModule,
    RoomsModule,
    BookingsModule,
    ChatModule,
    ContractDocumentsModule,
    PaymentsModule,
    NonRenewalModule,
    ContractsModule,
    LandlordModule,
    TenantsModule,
    MeModule,
    PublicModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
