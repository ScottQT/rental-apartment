import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { RoomStatus } from "@prisma/client";
import { Role } from "../common/auth/roles";
import { LandlordsRepository } from "../landlords/landlords.repository";
import { PrismaService } from "../prisma/prisma.service";
import { RoomsRepository } from "../rooms/rooms.repository";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { BookingsRepository } from "./bookings.repository";

type JwtUser = { sub: string; role: Role };

@Injectable()
export class BookingsService {
  constructor(
    private readonly bookingsRepo: BookingsRepository,
    private readonly roomsRepo: RoomsRepository,
    private readonly landlordsRepo: LandlordsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async create(currentUser: JwtUser, dto: CreateBookingDto) {
    if (currentUser.role !== Role.TENANT) {
      throw new ForbiddenException("Only tenant can create booking");
    }

    const room = await this.roomsRepo.findById(dto.roomId);
    if (!room) throw new NotFoundException("Room not found");
    if (room.status === RoomStatus.MAINTENANCE) {
      throw new BadRequestException("Room is under maintenance");
    }
    if (room.status !== RoomStatus.AVAILABLE) {
      throw new BadRequestException("Room is not available for booking");
    }

    const bookingDate = new Date(dto.bookingDate);

    const existing = await this.bookingsRepo.findReservedByRoom(room.id);
    if (existing) throw new BadRequestException("Room already has active booking");

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { id: room.property.landlord_id },
    });
    if (!landlord) throw new BadRequestException("Missing room landlord");

    const expireHours = await this.resolveBookingExpireHours();
    const expiresAt = new Date(Date.now() + expireHours * 60 * 60 * 1000);

    const [booking] = await this.prisma.$transaction([
      this.prisma.booking.create({
        data: {
          room_id: room.id,
          tenant_id: currentUser.sub,
          landlord_id: landlord.id,
          booking_date: bookingDate,
          expires_at: expiresAt,
        },
        select: {
          id: true,
          room_id: true,
          tenant_id: true,
          landlord_id: true,
          status: true,
          expires_at: true,
        },
      }),
      this.prisma.room.update({
        where: { id: room.id },
        data: { status: RoomStatus.RESERVED },
      }),
      this.prisma.notification.create({
        data: {
          user_id: landlord.user_id,
          title: "Booking created",
          body: `New booking for room ${room.name}`,
        },
      }),
    ]);

    return { data: booking };
  }

  async cancel(currentUser: JwtUser, bookingId: string) {
    const booking = await this.bookingsRepo.findById(bookingId);
    if (!booking) throw new NotFoundException("Booking not found");
    if (booking.status !== "RESERVED") {
      throw new BadRequestException("Only reserved booking can be cancelled");
    }

    const landlord = await this.landlordsRepo.findProfileByUserId(currentUser.sub);
    const isTenantOwner =
      currentUser.role === Role.TENANT && booking.tenant_id === currentUser.sub;
    const isLandlordOwner =
      currentUser.role === Role.LANDLORD &&
      landlord &&
      booking.landlord_id === landlord.id;

    if (!isTenantOwner && !isLandlordOwner) {
      throw new ForbiddenException("No permission to cancel booking");
    }

    await this.bookingsRepo.cancelAndReleaseRoom(booking.id, booking.room_id);
    return { data: { id: booking.id, status: "CANCELLED" } };
  }

  private async resolveBookingExpireHours() {
    const config = await this.prisma.systemConfig.findUnique({
      where: { key: "booking_expire_time_hours" },
    });
    const parsed = Number(config?.value ?? "4");
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 4;
  }
}

