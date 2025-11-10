import { config } from './config/env';
import { createApp } from './app';
import { getPool } from './infrastructure/db/postgres-client';
import { PostgresPaymentRepository } from './infrastructure/repositories/postgres-payment-repository';
import { buildPaymentGateways } from './infrastructure/payment-gateways/factory/payment-gateway-factory';
import { CreatePaymentUseCase } from './application/use-cases/create-payment.use-case';
import { GetPaymentUseCase } from './application/use-cases/get-payment.use-case';
import { HandlePaymentWebhookUseCase } from './application/use-cases/handle-payment-webhook.use-case';
import { PaymentController } from './infrastructure/http/controllers/payment-controller';
import { WebhookController } from './infrastructure/http/controllers/webhook-controller';
import { logger } from './shared/logger';

async function bootstrap() {
  const pool = getPool();
  const paymentRepository = new PostgresPaymentRepository(pool);
  const gateways = buildPaymentGateways();

  const createPaymentUseCase = new CreatePaymentUseCase(paymentRepository, gateways);
  const getPaymentUseCase = new GetPaymentUseCase(paymentRepository);
  const handlePaymentWebhookUseCase = new HandlePaymentWebhookUseCase(paymentRepository, gateways);

  const paymentController = new PaymentController(createPaymentUseCase, getPaymentUseCase);
  const webhookController = new WebhookController(handlePaymentWebhookUseCase);

  const app = createApp({ paymentController, webhookController });

  const server = app.listen(config.port, () => {
    logger.info(`🚀 Servidor iniciado en puerto ${config.port}`);
  });

  const shutdown = async () => {
    logger.info('Apagando servidor...');
    server.close(() => {
      logger.info('Servidor cerrado');
    });
    await pool.end();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
  logger.error('No fue posible iniciar la aplicación', error);
  process.exit(1);
});
