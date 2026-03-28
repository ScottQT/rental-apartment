import { ValidationPipe } from "@nestjs/common";

export function buildValidationPipe() {
  return new ValidationPipe({
    transform: true,
    transformOptions: { enableImplicitConversion: true },
    whitelist: true,
    forbidNonWhitelisted: true,
  });
}

