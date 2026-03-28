import { z } from "zod";

const baseEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export function parseBaseEnv(env: Record<string, unknown>) {
  return baseEnvSchema.parse(env);
}

