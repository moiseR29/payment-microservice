import { Pool } from 'pg';
import { Payment } from '../../domain/entities/payment';
import { PaymentStatus } from '../../domain/enums/payment-status';
import { PaymentRepository } from '../../domain/repositories/payment-repository';
import { PaymentMapper } from '../../application/mappers/payment.mapper';

export class PostgresPaymentRepository implements PaymentRepository {
  constructor(private readonly pool: Pool) {}

  async create(payment: Payment): Promise<void> {
    const data = PaymentMapper.toPersistence(payment);

    await this.pool.query(
      `INSERT INTO payments (
        id, provider, amount, currency, status, external_id, checkout_url, client_secret,
        description, metadata, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        data.id,
        data.provider,
        data.amount,
        data.currency,
        data.status,
        data.external_id,
        data.checkout_url,
        data.client_secret,
        data.description,
        data.metadata,
        data.created_at,
        data.updated_at
      ]
    );
  }

  async update(payment: Payment): Promise<void> {
    const data = PaymentMapper.toPersistence(payment);

    await this.pool.query(
      `UPDATE payments SET
        provider = $2,
        amount = $3,
        currency = $4,
        status = $5,
        external_id = $6,
        checkout_url = $7,
        client_secret = $8,
        description = $9,
        metadata = $10,
        created_at = $11,
        updated_at = $12
      WHERE id = $1`,
      [
        data.id,
        data.provider,
        data.amount,
        data.currency,
        data.status,
        data.external_id,
        data.checkout_url,
        data.client_secret,
        data.description,
        data.metadata,
        data.created_at,
        data.updated_at
      ]
    );
  }

  async findById(id: string): Promise<Payment | null> {
    const result = await this.pool.query('SELECT * FROM payments WHERE id = $1 LIMIT 1', [id]);

    if (result.rowCount === 0) {
      return null;
    }

    return PaymentMapper.toDomain(result.rows[0]);
  }

  async findByExternalId(externalId: string, provider: Payment['provider']): Promise<Payment | null> {
    const result = await this.pool.query(
      'SELECT * FROM payments WHERE external_id = $1 AND provider = $2 LIMIT 1',
      [externalId, provider]
    );

    if (result.rowCount === 0) {
      return null;
    }

    return PaymentMapper.toDomain(result.rows[0]);
  }

  async updateStatusByExternalId(
    externalId: string,
    provider: Payment['provider'],
    status: PaymentStatus
  ): Promise<void> {
    await this.pool.query(
      `UPDATE payments SET status = $3, updated_at = NOW()
       WHERE external_id = $1 AND provider = $2`,
      [externalId, provider, status]
    );
  }
}
