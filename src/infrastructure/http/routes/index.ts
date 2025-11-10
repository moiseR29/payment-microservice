import { Router } from 'express';
import { PaymentController } from '../controllers/payment-controller';
import { WebhookController } from '../controllers/webhook-controller';
import { buildPaymentRouter } from './payment.routes';
import { buildWebhookRouter } from './webhook.routes';

interface RoutesDeps {
  paymentController: PaymentController;
  webhookController: WebhookController;
}

export const buildRoutes = ({ paymentController, webhookController }: RoutesDeps): Router => {
  const router = Router();

  router.use('/payments', buildPaymentRouter(paymentController));
  router.use('/webhooks', buildWebhookRouter(webhookController));

  return router;
};
