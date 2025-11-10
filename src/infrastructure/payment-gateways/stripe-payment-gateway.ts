import Stripe from 'stripe';
import { PaymentStatus } from '../../domain/enums/payment-status';
import {
  CreatePaymentPayload,
  CreatePaymentResult,
  PaymentGateway
} from '../../domain/services/payment-gateway';

interface StripeGatewayConfig {
  apiKey: string;
  webhookSecret: string;
}

interface StripeWebhookPayload {
  rawBody: Buffer;
  signature: string;
}

export class StripePaymentGateway implements PaymentGateway {
  public readonly provider = 'stripe' as const;

  private readonly client: Stripe;

  constructor(private readonly config: StripeGatewayConfig) {
    this.client = new Stripe(config.apiKey, {
      apiVersion: '2023-10-16'
    });
  }

  async createPayment(payload: CreatePaymentPayload): Promise<CreatePaymentResult> {
    const amountInMinorUnits = Math.round(payload.amount * 100);

    const intent = await this.client.paymentIntents.create(
      {
        amount: amountInMinorUnits,
        currency: payload.currency.toLowerCase(),
        description: payload.description,
        metadata: this.sanitizeMetadata(payload.metadata),
        automatic_payment_methods: {
          enabled: true
        }
      },
      {
        idempotencyKey: payload.idempotencyKey
      }
    );

    return {
      externalId: intent.id,
      status: this.mapStripeStatus(intent.status ?? 'requires_payment_method'),
      clientSecret: intent.client_secret ?? undefined,
      rawResponse: intent as unknown as Record<string, unknown>
    };
  }

  async mapEventStatus(eventPayload: StripeWebhookPayload) {
    if (!eventPayload.signature) {
      throw new Error('Firma de Stripe ausente en la cabecera');
    }

    const event = this.client.webhooks.constructEvent(
      eventPayload.rawBody,
      eventPayload.signature,
      this.config.webhookSecret
    );

    if (!('object' in event.data)) {
      throw new Error('Evento de Stripe sin objeto asociado');
    }

    const paymentIntent = event.data.object as Stripe.PaymentIntent;

    const status = this.mapStripeStatus(paymentIntent.status ?? 'requires_payment_method');

    return {
      externalId: paymentIntent.id,
      status,
      metadata: {
        stripeEventId: event.id,
        eventType: event.type,
        latestCharge: paymentIntent.latest_charge
      }
    };
  }

  private mapStripeStatus(stripeStatus: Stripe.PaymentIntent.Status): PaymentStatus {
    switch (stripeStatus) {
      case 'succeeded':
        return PaymentStatus.SUCCEEDED;
      case 'processing':
      case 'requires_action':
      case 'requires_confirmation':
        return PaymentStatus.PROCESSING;
      case 'requires_payment_method':
      case 'requires_capture':
        return PaymentStatus.PENDING;
      case 'canceled':
        return PaymentStatus.FAILED;
      default:
        return PaymentStatus.PROCESSING;
    }
  }

  private sanitizeMetadata(
    metadata?: Record<string, unknown>
  ): Stripe.MetadataParam | undefined {
    if (!metadata) {
      return undefined;
    }

    return Object.entries(metadata).reduce<Stripe.MetadataParam>((acc, [key, value]) => {
      if (value === null || value === undefined) {
        return acc;
      }

      acc[key] = String(value);

      return acc;
    }, {});
  }
}
