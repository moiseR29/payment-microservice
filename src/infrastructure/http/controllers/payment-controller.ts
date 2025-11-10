import { Request, Response, NextFunction } from 'express';
import { CreatePaymentUseCase } from '../../../application/use-cases/create-payment.use-case';
import { GetPaymentUseCase } from '../../../application/use-cases/get-payment.use-case';
import { createPaymentSchema } from '../../../application/dto/create-payment-request.dto';

export class PaymentController {
  constructor(
    private readonly createPaymentUseCase: CreatePaymentUseCase,
    private readonly getPaymentUseCase: GetPaymentUseCase
  ) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = createPaymentSchema.parse(req.body);
      const payment = await this.createPaymentUseCase.execute(payload);

      res.status(201).json({
        data: payment
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const payment = await this.getPaymentUseCase.execute(id);

      res.status(200).json({
        data: payment
      });
    } catch (error) {
      next(error);
    }
  };
}
