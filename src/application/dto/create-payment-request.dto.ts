import { z } from 'zod';

export const createPaymentSchema = z.object({
  provider: z.enum(['stripe', 'mercadopago']),
  amount: z.number().positive(),
  currency: z.string().length(3),
  description: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

export type CreatePaymentRequestDto = z.infer<typeof createPaymentSchema>;
