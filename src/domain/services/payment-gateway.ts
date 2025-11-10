import { PaymentStatus } from '../enums/payment-status';

export interface CreatePaymentPayload {
  idempotencyKey: string;
  amount: number;
  currency: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface CreatePaymentResult {
  externalId: string;
  status: PaymentStatus;
  checkoutUrl?: string;
  clientSecret?: string;
  rawResponse?: Record<string, unknown>;
}

export interface PaymentGateway {
  provider: 'stripe' | 'mercadopago';
  createPayment(payload: CreatePaymentPayload): Promise<CreatePaymentResult>;
  mapEventStatus(event: unknown): Promise<{
    externalId: string;
    status: PaymentStatus;
    metadata?: Record<string, unknown>;
  }>;
}
