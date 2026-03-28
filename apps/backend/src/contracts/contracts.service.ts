import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ActivityEntity, ActivityType } from "@prisma/client";
import { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { ActivitiesService } from "../activities/activities.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateContractDto } from "./dto/create-contract.dto";

@Injectable()
export class ContractsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activities: ActivitiesService,
  ) {}

  async create(currentUser: RequestUser, dto: CreateContractDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can assign tenant");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    const room = await this.prisma.room.findFirst({
      where: {
        id: dto.roomId,
        property: { landlord_id: landlord.id },
      },
      select: { id: true, status: true, max_people: true },
    });
    if (!room) throw new NotFoundException("Room not found");
    if (room.status === "MAINTENANCE" || room.status === "RESERVED") {
      throw new BadRequestException("Room is not rentable");
    }

    const tenant = await this.prisma.user.findFirst({
      where: { id: dto.tenantId, role: "TENANT", status: "ACTIVE" },
      select: { id: true },
    });
    if (!tenant) throw new NotFoundException("Tenant not found/active");

    const activeElsewhere = await this.prisma.contract.findFirst({
      where: { tenant_id: tenant.id, status: "ACTIVE", room_id: { not: room.id } },
      select: { id: true },
    });
    if (activeElsewhere) {
      throw new BadRequestException("Tenant already has active contract in another room");
    }

    const activeInRoom = await this.prisma.contract.count({
      where: { room_id: room.id, status: "ACTIVE" },
    });
    const capacity = room.max_people ?? 1;
    if (activeInRoom >= capacity) {
      throw new BadRequestException("Room is full");
    }

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    if (startDate.getTime() >= endDate.getTime()) {
      throw new BadRequestException("start_date must be < end_date");
    }

    const [contract] = await this.prisma.$transaction([
      this.prisma.contract.create({
        data: {
          landlord_id: landlord.id,
          room_id: room.id,
          tenant_id: tenant.id,
          start_date: startDate,
          end_date: endDate,
          status: "ACTIVE",
          deposit_amount: dto.depositAmount,
        },
        select: {
          id: true,
          room_id: true,
          tenant_id: true,
          status: true,
          start_date: true,
          end_date: true,
        },
      }),
      this.prisma.room.update({
        where: { id: room.id },
        data: { status: "OCCUPIED" },
      }),
    ]);

    await this.activities.record({
      userId: currentUser.sub,
      type: ActivityType.CREATE_CONTRACT,
      entity: ActivityEntity.CONTRACT,
      entityId: contract.id,
      description: "New rental contract created",
      metadata: { roomId: room.id, tenantId: tenant.id },
    });

    return { data: contract };
  }

  async end(currentUser: RequestUser, contractId: string) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can end contract");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    const contract = await this.prisma.contract.findFirst({
      where: { id: contractId, landlord_id: landlord.id },
      select: { id: true, room_id: true, status: true },
    });
    if (!contract) throw new NotFoundException("Contract not found");
    if (contract.status !== "ACTIVE") {
      throw new BadRequestException("Only active contract can be ended");
    }

    await this.prisma.$transaction([
      this.prisma.contract.update({
        where: { id: contract.id },
        data: { status: "ENDED" },
      }),
      this.prisma.room.update({
        where: { id: contract.room_id },
        data: { status: "AVAILABLE" },
      }),
    ]);

    await this.activities.record({
      userId: currentUser.sub,
      type: ActivityType.END_CONTRACT,
      entity: ActivityEntity.CONTRACT,
      entityId: contract.id,
      description: "Contract ended",
      metadata: { roomId: contract.room_id },
    });

    return { data: { id: contract.id, status: "ended" } };
  }
}

