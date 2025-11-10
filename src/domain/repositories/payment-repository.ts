import { Payment } from '../entities/payment';
import { PaymentStatus } from '../enums/payment-status';

export interface PaymentRepository {
  create(payment: Payment): Promise<void>;
  update(payment: Payment): Promise<void>;
  findById(id: string): Promise<Payment | null>;
  findByExternalId(externalId: string, provider: Payment['provider']): Promise<Payment | null>;
  updateStatusByExternalId(externalId: string, provider: Payment['provider'], status: PaymentStatus): Promise<void>;
}
