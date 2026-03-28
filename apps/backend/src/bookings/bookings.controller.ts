import { Body, Controller, Param, Post, Req, UseGuards } from "@nestjs/common";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { BookingsService } from "./bookings.service";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/bookings")
@UseGuards(RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Roles(Role.TENANT)
  create(@Req() req: RequestWithUser, @Body() dto: CreateBookingDto) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.bookingsService.create(req.user, dto);
  }

  @Post(":bookingId/cancel")
  @Roles(Role.TENANT, Role.LANDLORD)
  cancel(@Req() req: RequestWithUser, @Param("bookingId") bookingId: string) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.bookingsService.cancel(req.user, bookingId);
  }
}

