import express, { Express } from 'express';
import cors from 'cors';
import { buildRoutes } from './infrastructure/http/routes';
import { PaymentController } from './infrastructure/http/controllers/payment-controller';
import { WebhookController } from './infrastructure/http/controllers/webhook-controller';
import { errorHandler } from './interfaces/http/error-handler';

interface AppDependencies {
  paymentController: PaymentController;
  webhookController: WebhookController;
}

export const createApp = ({ paymentController, webhookController }: AppDependencies): Express => {
  const app = express();

  app.use(cors());
  app.use((req, _res, next) => {
    req.setTimeout(15000);
    next();
  });
  app.use(
    express.json({
      verify: (req, _res, buf) => {
        (req as any).rawBody = Buffer.from(buf);
      }
    })
  );
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api', buildRoutes({ paymentController, webhookController }));

  app.use(errorHandler);

  return app;
};
