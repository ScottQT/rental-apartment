import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RequestUser } from "../common/http/request-user";
import { Role } from "../common/auth/roles";
import { TreeQueryDto } from "./dto/tree-query.dto";

@Injectable()
export class LandlordService {
  constructor(private readonly prisma: PrismaService) {}

  async tree(currentUser: RequestUser, query: TreeQueryDto) {
    if (currentUser.role !== Role.LANDLORD) {
      throw new ForbiddenException("Only landlord can access tree");
    }

    const landlord = await this.prisma.landlordProfile.findUnique({
      where: { user_id: currentUser.sub },
      select: { id: true },
    });
    if (!landlord) throw new NotFoundException("Landlord profile not found");

    if (query.level === "properties") {
      const properties = await this.prisma.property.findMany({
        where: { landlord_id: landlord.id },
        select: { id: true, name: true, rooms: { select: { id: true } } },
        orderBy: { created_at: "asc" },
      });
      return {
        data: properties.map((p) => ({
          id: p.id,
          name: p.name,
          totalRooms: p.rooms.length,
        })),
      };
    }

    if (query.level === "rooms") {
      if (!query.propertyId) throw new BadRequestException("propertyId is required");
      const property = await this.prisma.property.findFirst({
        where: { id: query.propertyId, landlord_id: landlord.id },
        select: { id: true, name: true },
      });
      if (!property) throw new NotFoundException("Property not found");

      const rooms = await this.prisma.room.findMany({
        where: { property_id: property.id },
        select: {
          id: true,
          name: true,
          status: true,
          _count: { select: { contracts: { where: { status: "ACTIVE" } } } },
        },
        orderBy: { created_at: "asc" },
      });

      return {
        data: {
          id: property.id,
          name: property.name,
          rooms: rooms.map((r) => ({
            id: r.id,
            room_number: r.name,
            status: r.status.toLowerCase(),
            tenant_count: r._count.contracts,
          })),
        },
      };
    }

    if (!query.roomId) throw new BadRequestException("roomId is required");
    const room = await this.prisma.room.findFirst({
      where: { id: query.roomId, property: { landlord_id: landlord.id } },
      select: { id: true, name: true, status: true },
    });
    if (!room) throw new NotFoundException("Room not found");

    const contracts = await this.prisma.contract.findMany({
      where: { room_id: room.id, status: "ACTIVE" },
      select: {
        tenant: {
          select: {
            id: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        invoices: { where: { status: "UNPAID" }, select: { id: true }, take: 1 },
      },
      orderBy: { created_at: "asc" },
    });

    return {
      data: {
        id: room.id,
        room_number: room.name,
        status: room.status.toLowerCase(),
        tenants: contracts.map((c) => ({
          id: c.tenant.id,
          name: c.tenant.email ?? c.tenant.phone ?? c.tenant.id,
          status: c.tenant.status.toLowerCase(),
          debt: c.invoices.length > 0,
        })),
      },
    };
  }
}

