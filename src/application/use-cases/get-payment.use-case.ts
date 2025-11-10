import { PaymentRepository } from '../../domain/repositories/payment-repository';
import { NotFoundError } from '../errors/not-found-error';

export class GetPaymentUseCase {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  async execute(id: string) {
    const payment = await this.paymentRepository.findById(id);

    if (!payment) {
      throw new NotFoundError(`Pago con id ${id} no encontrado`);
    }

    return payment.toJSON();
  }
}
