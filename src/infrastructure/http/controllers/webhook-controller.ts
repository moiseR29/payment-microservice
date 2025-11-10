import { Request, Response, NextFunction } from 'express';
import { HandlePaymentWebhookUseCase } from '../../../application/use-cases/handle-payment-webhook.use-case';

export class WebhookController {
  constructor(private readonly handleWebhookUseCase: HandlePaymentWebhookUseCase) {}

  handleStripe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const signature = req.headers['stripe-signature'] as string | undefined;
      const rawBody = (req as any).rawBody as Buffer | undefined;

      if (!rawBody) {
        throw new Error('No se recibió el cuerpo raw necesario para Stripe');
      }

      const result = await this.handleWebhookUseCase.execute({
        provider: 'stripe',
        eventPayload: {
          rawBody,
          signature
        }
      });

      res.status(200).json({ received: true, data: result });
    } catch (error) {
      next(error);
    }
  };

  handleMercadoPago = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.handleWebhookUseCase.execute({
        provider: 'mercadopago',
        eventPayload: {
          body: req.body,
          query: req.query
        }
      });

      res.status(200).json({ received: true, data: result });
    } catch (error) {
      next(error);
    }
  };
}
