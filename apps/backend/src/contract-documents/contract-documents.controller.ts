import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import { getUserFromHeaders } from "../common/http/request-user";
import { ContractDocumentsService } from "./contract-documents.service";
import { CreateContractDocumentDto } from "./dto/create-contract-document.dto";
import { SendContractDocumentDto } from "./dto/send-contract-document.dto";
import { UpdateContractDocumentDto } from "./dto/update-contract-document.dto";

@Controller("/api/v1/contract-documents")
export class ContractDocumentsController {
  constructor(private readonly service: ContractDocumentsService) {}

  private user(req: { headers: Record<string, string | string[] | undefined> }) {
    const u = getUserFromHeaders(req.headers);
    if (!u) throw new UnauthorizedException("Missing x-user-id/x-user-role");
    return u;
  }

  @Get("templates")
  listTemplates(@Req() req: { headers: Record<string, string | string[] | undefined> }) {
    void this.user(req);
    return this.service.listTemplates();
  }

  @Get("templates/:id")
  getTemplate(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
  ) {
    void this.user(req);
    return this.service.getTemplate(id);
  }

  @Post()
  create(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Body() dto: CreateContractDocumentDto,
  ) {
    return this.service.create(this.user(req), dto);
  }

  @Get()
  listMine(@Req() req: { headers: Record<string, string | string[] | undefined> }) {
    return this.service.listForLandlord(this.user(req));
  }

  @Get(":id")
  getOne(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
  ) {
    return this.service.getOne(this.user(req), id);
  }

  @Patch(":id")
  update(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
    @Body() dto: UpdateContractDocumentDto,
  ) {
    return this.service.update(this.user(req), id, dto);
  }

  @Post(":id/send")
  send(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
    @Body() dto: SendContractDocumentDto,
  ) {
    return this.service.send(this.user(req), id, dto);
  }

  @Post(":id/accept")
  accept(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
  ) {
    return this.service.accept(this.user(req), id);
  }

  @Post(":id/reject")
  reject(
    @Req() req: { headers: Record<string, string | string[] | undefined> },
    @Param("id") id: string,
  ) {
    return this.service.reject(this.user(req), id);
  }
}
