import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  STRIPE_API_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  MERCADOPAGO_ACCESS_TOKEN: z.string().min(1),
  APP_BASE_URL: z.string().url()
});

const env = envSchema.parse(process.env);

export const config = {
  port: env.PORT,
  databaseUrl: env.DATABASE_URL,
  stripeApiKey: env.STRIPE_API_KEY,
  stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET,
  mercadoPagoAccessToken: env.MERCADOPAGO_ACCESS_TOKEN,
  appBaseUrl: env.APP_BASE_URL
};
