import { PaymentGateway } from '../../../domain/services/payment-gateway';
import { config } from '../../../config/env';
import { StripePaymentGateway } from '../stripe-payment-gateway';
import { MercadoPagoPaymentGateway } from '../mercadopago-payment-gateway';

export const buildPaymentGateways = (): Record<'stripe' | 'mercadopago', PaymentGateway> => {
  const stripeGateway = new StripePaymentGateway({
    apiKey: config.stripeApiKey,
    webhookSecret: config.stripeWebhookSecret
  });

  const mercadoPagoGateway = new MercadoPagoPaymentGateway({
    accessToken: config.mercadoPagoAccessToken,
    backUrl: config.appBaseUrl
  });

  return {
    stripe: stripeGateway,
    mercadopago: mercadoPagoGateway
  };
};
