import { PaymentRepository } from '../../domain/repositories/payment-repository';
import { PaymentGateway } from '../../domain/services/payment-gateway';
import { NotFoundError } from '../errors/not-found-error';

interface HandleWebhookInput {
  provider: 'stripe' | 'mercadopago';
  eventPayload: unknown;
}

export class HandlePaymentWebhookUseCase {
  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly gateways: Record<'stripe' | 'mercadopago', PaymentGateway>
  ) {}

  async execute({ provider, eventPayload }: HandleWebhookInput) {
    const gateway = this.gateways[provider];

    if (!gateway) {
      throw new Error(`Pasarela ${provider} no soportada`);
    }

    const { externalId, status, metadata } = await gateway.mapEventStatus(eventPayload);

    const payment = await this.paymentRepository.findByExternalId(externalId, provider);

    if (!payment) {
      throw new NotFoundError(`Pago no encontrado para referencia externa ${externalId}`);
    }

    payment.updateStatus(status);
    payment.updateExternalReferences({
      metadata: {
        ...(payment.metadata ?? {}),
        ...(metadata ?? {})
      }
    });

    await this.paymentRepository.update(payment);

    return payment.toJSON();
  }
}
