import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { PropertiesService } from "./properties.service";
import { CreatePropertyDto } from "./dto/create-property.dto";
import { Roles } from "../common/auth/roles.decorator";
import { Role } from "../common/auth/roles";
import { RolesGuard } from "../common/auth/roles.guard";

type RequestWithUser = { user?: { sub: string; role: Role } };

@Controller("/api/v1/properties")
@UseGuards(RolesGuard)
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  @Roles(Role.LANDLORD)
  list(@Req() req: RequestWithUser) {
    if (!req.user) return { error: { message: "Missing user" } };
    return this.propertiesService.list(req.user);
  }

  @Post()
  @Roles(Role.LANDLORD)
  create(@Req() req: RequestWithUser, @Body() dto: CreatePropertyDto) {
    if (!req.user) {
      return { error: { message: "Missing user" } };
    }
    return this.propertiesService.create(req.user, dto);
  }
}

