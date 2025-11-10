import { Payment } from '../../domain/entities/payment';

export interface PaymentPersistenceModel {
  id: string;
  provider: string;
  amount: number;
  currency: string;
  status: string;
  external_id: string | null;
  checkout_url: string | null;
  client_secret: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  created_at: Date;
  updated_at: Date;
}

export class PaymentMapper {
  static toPersistence(payment: Payment): PaymentPersistenceModel {
    const json = payment.toJSON();
    return {
      id: json.id,
      provider: json.provider,
      amount: json.amount,
      currency: json.currency,
      status: json.status,
      external_id: json.externalId ?? null,
      checkout_url: json.checkoutUrl ?? null,
      client_secret: json.clientSecret ?? null,
      description: json.description ?? null,
      metadata: json.metadata ?? null,
      created_at: json.createdAt,
      updated_at: json.updatedAt
    };
  }

  static toDomain(row: PaymentPersistenceModel): Payment {
    return new Payment({
      id: row.id,
      provider: row.provider as 'stripe' | 'mercadopago',
      amount: row.amount,
      currency: row.currency,
      status: row.status as any,
      externalId: row.external_id ?? undefined,
      checkoutUrl: row.checkout_url ?? undefined,
      clientSecret: row.client_secret ?? undefined,
      description: row.description ?? undefined,
      metadata: row.metadata ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    });
  }
}
