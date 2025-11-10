import { MercadoPagoConfig, Preference, Payment as MercadoPagoPayment } from 'mercadopago';
import { PaymentStatus } from '../../domain/enums/payment-status';
import {
  CreatePaymentPayload,
  CreatePaymentResult,
  PaymentGateway
} from '../../domain/services/payment-gateway';

interface MercadoPagoGatewayConfig {
  accessToken: string;
  backUrl: string;
}

interface MercadoPagoWebhookPayload {
  body: any;
  query: Record<string, any>;
}

export class MercadoPagoPaymentGateway implements PaymentGateway {
  public readonly provider = 'mercadopago' as const;

  private readonly client: MercadoPagoConfig;
  private readonly preferenceClient: Preference;
  private readonly paymentClient: MercadoPagoPayment;

  constructor(private readonly config: MercadoPagoGatewayConfig) {
    this.client = new MercadoPagoConfig({ accessToken: config.accessToken });
    this.preferenceClient = new Preference(this.client);
    this.paymentClient = new MercadoPagoPayment(this.client);
  }

  async createPayment(payload: CreatePaymentPayload): Promise<CreatePaymentResult> {
    const preference = await this.preferenceClient.create({
      body: {
        items: [
          {
            id: payload.idempotencyKey,
            title: payload.description ?? 'Pago de servicio',
            quantity: 1,
            unit_price: payload.amount,
            currency_id: payload.currency
          }
        ],
        metadata: {
          ...payload.metadata,
          internalPaymentId: payload.idempotencyKey
        },
        back_urls: {
          success: `${this.config.backUrl}/payments/success`,
          pending: `${this.config.backUrl}/payments/pending`,
          failure: `${this.config.backUrl}/payments/failure`
        },
        auto_return: 'approved'
      }
    });

    if (!preference.id) {
      throw new Error('Mercado Pago no devolvió el identificador de preferencia');
    }

    return {
      externalId: preference.id,
      status: PaymentStatus.PENDING,
      checkoutUrl: preference.init_point ?? preference.sandbox_init_point ?? undefined,
      rawResponse: preference as unknown as Record<string, unknown>
    };
  }

  async mapEventStatus(eventPayload: MercadoPagoWebhookPayload) {
    const paymentId =
      eventPayload?.body?.data?.id ??
      eventPayload?.query?.['data.id'] ??
      eventPayload?.query?.id;

    if (!paymentId) {
      throw new Error('Evento de Mercado Pago sin identificador de pago');
    }

    const payment = (await this.paymentClient.get({ id: paymentId })) as any;
    const paymentData = (payment?.response ?? payment?.body ?? payment) as {
      id: string | number;
      status: string;
      status_detail?: string;
      payment_method_id?: string;
      external_reference?: string | null;
    } | undefined;

    if (!paymentData) {
      throw new Error(`No se pudo recuperar el pago ${paymentId} de Mercado Pago`);
    }

    const status = this.mapMercadoPagoStatus(paymentData.status);

    return {
      externalId: paymentData.external_reference ?? String(paymentData.id),
      status,
      metadata: {
        mercadoPagoId: paymentData.id,
        status_detail: paymentData.status_detail,
        payment_method: paymentData.payment_method_id
      }
    };
  }

  private mapMercadoPagoStatus(status: string): PaymentStatus {
    switch (status) {
      case 'approved':
        return PaymentStatus.SUCCEEDED;
      case 'pending':
      case 'in_process':
        return PaymentStatus.PROCESSING;
      case 'rejected':
      case 'cancelled':
      case 'charged_back':
        return PaymentStatus.FAILED;
      default:
        return PaymentStatus.PROCESSING;
    }
  }
}
