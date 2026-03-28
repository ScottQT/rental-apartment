import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { ActivityEntity, ActivityType, RoomStatus } from "@prisma/client";
import { Role } from "../common/auth/roles";
import { ActivitiesService } from "../activities/activities.service";
import { LandlordsRepository } from "../landlords/landlords.repository";
import { RoomsRepository } from "./rooms.repository";
import { PrismaService } from "../prisma/prisma.service";
import { CreateRoomDto } from "./dto/create-room.dto";
import { UpdateRoomDto } from "./dto/update-room.dto";

type JwtUser = { sub: string; role: Role };

@Injectable()
export class RoomsService {
  constructor(
    private readonly roomsRepo: RoomsRepository,
    private readonly landlordsRepo: LandlordsRepository,
    private readonly prisma: PrismaService,
    private readonly activities: ActivitiesService,
  ) {}

  async create(currentUser: JwtUser, dto: CreateRoomDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can create room");
    }

    const landlord = await this.landlordsRepo.findProfileByUserId(currentUser.sub);
    if (!landlord) throw new ForbiddenException("Missing landlord profile");

    const property = await this.prisma.property.findFirst({
      where: { id: dto.propertyId, landlord_id: landlord.id },
      select: { id: true },
    });
    if (!property) throw new NotFoundException("Property not found");

    const room = await this.roomsRepo.create({
      propertyId: property.id,
      name: dto.roomNumber,
      basePrice: dto.basePrice,
      area: dto.area,
      maxPeople: dto.maxPeople,
      images: dto.images,
      latitude: dto.latitude,
      longitude: dto.longitude,
      address: dto.address,
      depositAmount: dto.depositAmount,
    });
    return { data: room };
  }

  async findOne(currentUser: JwtUser, roomId: string) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can view room detail");
    }
    const landlord = await this.landlordsRepo.findProfileByUserId(currentUser.sub);
    if (!landlord) throw new ForbiddenException("Missing landlord profile");

    const room = await this.roomsRepo.findById(roomId);
    if (!room) throw new NotFoundException("Room not found");
    if (room.property.landlord_id !== landlord.id) {
      throw new ForbiddenException("Room does not belong to current landlord");
    }

    return {
      data: {
        id: room.id,
        property_id: room.property_id,
        name: room.name,
        status: room.status,
        base_price: room.base_price,
        area: room.area,
        max_people: room.max_people,
        images: room.images,
        latitude: room.latitude,
        longitude: room.longitude,
        address: room.address,
        deposit_amount: room.deposit_amount,
        property: { id: room.property.id, name: room.property.name, address: room.property.address },
      },
    };
  }

  async update(currentUser: JwtUser, roomId: string, dto: UpdateRoomDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can update room");
    }

    const landlord = await this.landlordsRepo.findProfileByUserId(currentUser.sub);
    if (!landlord) throw new ForbiddenException("Missing landlord profile");

    const room = await this.roomsRepo.findById(roomId);
    if (!room) throw new NotFoundException("Room not found");
    if (room.property.landlord_id !== landlord.id) {
      throw new ForbiddenException("Room does not belong to current landlord");
    }

    const active = await this.roomsRepo.findActiveContract(room.id);
    if (active) {
      if (dto.basePrice !== undefined) {
        throw new BadRequestException("Cannot change price while an active contract exists");
      }
      if (dto.status !== undefined && dto.status !== room.status) {
        throw new BadRequestException("Cannot change status while an active contract exists");
      }
    }

    const data: Prisma.RoomUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.basePrice !== undefined) data.base_price = dto.basePrice;
    if (dto.depositAmount !== undefined) data.deposit_amount = dto.depositAmount;
    if (dto.address !== undefined) data.address = dto.address;
    if (dto.latitude !== undefined) data.latitude = dto.latitude;
    if (dto.longitude !== undefined) data.longitude = dto.longitude;
    if (dto.images !== undefined) data.images = dto.images;
    if (dto.status !== undefined) data.status = dto.status;

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("No fields to update");
    }

    const updated = await this.roomsRepo.update(room.id, data);

    await this.activities.record({
      userId: currentUser.sub,
      type: ActivityType.UPDATE_ROOM,
      entity: ActivityEntity.ROOM,
      entityId: room.id,
      description: "Room updated",
      metadata: { fields: Object.keys(data) },
    });

    return { data: updated };
  }

  async updateStatus(currentUser: JwtUser, roomId: string, nextStatus: RoomStatus) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can update room status");
    }

    const landlord = await this.landlordsRepo.findProfileByUserId(currentUser.sub);
    if (!landlord) throw new ForbiddenException("Missing landlord profile");

    const room = await this.roomsRepo.findById(roomId);
    if (!room) throw new NotFoundException("Room not found");
    if (room.property.landlord_id !== landlord.id) {
      throw new ForbiddenException("Room does not belong to current landlord");
    }

    if (room.status === RoomStatus.OCCUPIED && nextStatus === RoomStatus.AVAILABLE) {
      const activeContract = await this.roomsRepo.findActiveContract(room.id);
      if (activeContract) {
        throw new BadRequestException(
          "Cannot set occupied room to available while contract is active",
        );
      }
    }

    const updated = await this.roomsRepo.updateStatus(room.id, nextStatus);
    return { data: updated };
  }
}

