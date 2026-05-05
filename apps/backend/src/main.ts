import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { IoAdapter } from "@nestjs/platform-socket.io";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";
import { AppModule } from "./app.module";
import { buildValidationPipe } from "./common/http/validation.pipe";
import { Role } from "./common/auth/roles";

async function bootstrap() {
  const uploadDir = join(process.cwd(), "uploads");
  if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useWebSocketAdapter(new IoAdapter(app));
  app.useStaticAssets(uploadDir, { prefix: "/uploads/" });
  app.useGlobalPipes(buildValidationPipe());
  const extraOrigins =
    process.env.FRONTEND_ORIGINS?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) ?? [];
  app.enableCors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3002",
      "http://localhost:3003",
      ...extraOrigins,
    ],
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-user-id",
      "x-user-role",
    ],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });
  // Ensure OPTIONS preflight returns 204 (Express default is 404 without route)
  app.use((req: { method?: string }, res: { sendStatus: (code: number) => unknown }, next: () => void) => {
    if (req.method === "OPTIONS") return res.sendStatus(204);
    return next();
  });

  // Temporary auth bridge: populate req.user from x-user-* headers.
  // This enables RBAC (RolesGuard) without full JWT guard wiring yet.
  app.use(
    (
      req: {
        headers: Record<string, string | string[] | undefined>;
        user?: { sub: string; role: Role };
      },
      _res: unknown,
      next: () => void,
    ) => {
      const id = Array.isArray(req.headers["x-user-id"])
        ? req.headers["x-user-id"][0]
        : req.headers["x-user-id"];
      const roleRaw = Array.isArray(req.headers["x-user-role"])
        ? req.headers["x-user-role"][0]
        : req.headers["x-user-role"];
      const role = (roleRaw ?? "").toUpperCase() as Role;

      if (id && Object.values(Role).includes(role)) {
        req.user = { sub: id, role };
      }
      next();
    },
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Apartment Rental API")
    .setDescription("API docs for apartment rental management system")
    .setVersion("v1")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document);

  // Cùng mặc định với apps/user api-client (localhost:3001) và apps/backend/.env.example
  await app.listen(process.env.PORT ?? 3001);
}

bootstrap().catch((err: unknown) => {
  console.error("Failed to start Nest application:", err);
  process.exit(1);
});
