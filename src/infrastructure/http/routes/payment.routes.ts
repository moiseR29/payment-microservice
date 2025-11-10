import { Router } from 'express';
import { PaymentController } from '../controllers/payment-controller';

export const buildPaymentRouter = (paymentController: PaymentController): Router => {
  const router = Router();

  router.post('/', paymentController.create);
  router.get('/:id', paymentController.getById);

  return router;
};
