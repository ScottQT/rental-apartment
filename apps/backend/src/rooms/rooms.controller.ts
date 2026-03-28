import { Body, Controller, Get, Param, Patch, Post, Put, Req, UseGuards } from "@nestjs/common";
import { RoomStatus } from "@prisma/client";
import { Role } from "../common/auth/roles";
import { Roles } from "../common/auth/roles.decorator";
import { RolesGuard } from "../common/auth/roles.guard";
import { CreateRoomDto } from "./dto/create-room.dto";
import { UpdateRoomDto } from "./dto/update-room.dto";
import { UpdateRoomStatusDto } from "./dto/update-room-status.dto";
import { RoomsService } from "./rooms.service";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/rooms")
@UseGuards(RolesGuard)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @Roles(Role.LANDLORD)
  create(@Req() req: RequestWithUser, @Body() dto: CreateRoomDto) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.roomsService.create(req.user, dto);
  }

  @Get(":roomId")
  @Roles(Role.LANDLORD)
  getOne(@Req() req: RequestWithUser, @Param("roomId") roomId: string) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.roomsService.findOne(req.user, roomId);
  }

  @Put(":roomId")
  @Roles(Role.LANDLORD)
  update(
    @Req() req: RequestWithUser,
    @Param("roomId") roomId: string,
    @Body() dto: UpdateRoomDto,
  ) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.roomsService.update(req.user, roomId, dto);
  }

  @Patch(":roomId/status")
  @Roles(Role.LANDLORD)
  updateStatus(
    @Req() req: RequestWithUser,
    @Param("roomId") roomId: string,
    @Body() dto: UpdateRoomStatusDto,
  ) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.roomsService.updateStatus(req.user, roomId, dto.status as RoomStatus);
  }
}

