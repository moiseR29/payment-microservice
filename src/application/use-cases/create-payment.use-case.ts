import { randomUUID } from 'crypto';
import { Payment } from '../../domain/entities/payment';
import { PaymentStatus } from '../../domain/enums/payment-status';
import { PaymentRepository } from '../../domain/repositories/payment-repository';
import { PaymentGateway } from '../../domain/services/payment-gateway';
import { CreatePaymentRequestDto } from '../dto/create-payment-request.dto';

export class CreatePaymentUseCase {
  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly gateways: Record<'stripe' | 'mercadopago', PaymentGateway>
  ) {}

  async execute(input: CreatePaymentRequestDto) {
    const gateway = this.gateways[input.provider];

    if (!gateway) {
      throw new Error(`Pasarela ${input.provider} no soportada`);
    }

    const payment = new Payment({
      id: randomUUID(),
      provider: input.provider,
      amount: input.amount,
      currency: input.currency.toUpperCase(),
      status: PaymentStatus.PENDING,
      description: input.description ?? null,
      metadata: input.metadata ?? null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const gatewayResult = await gateway.createPayment({
      idempotencyKey: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      description: payment.description ?? undefined,
      metadata: payment.metadata ?? undefined
    });

    payment.updateExternalReferences({
      externalId: gatewayResult.externalId,
      checkoutUrl: gatewayResult.checkoutUrl,
      clientSecret: gatewayResult.clientSecret,
      metadata: {
        ...(payment.metadata ?? {}),
        gatewayResponse: gatewayResult.rawResponse ?? {}
      }
    });

    payment.updateStatus(gatewayResult.status ?? PaymentStatus.PROCESSING);

    await this.paymentRepository.create(payment);

    return payment.toJSON();
  }
}
