import { Router } from 'express';
import { WebhookController } from '../controllers/webhook-controller';

export const buildWebhookRouter = (webhookController: WebhookController): Router => {
  const router = Router();

  router.post('/stripe', webhookController.handleStripe);
  router.post('/mercadopago', webhookController.handleMercadoPago);

  return router;
};
