import { PaymentStatus } from '../enums/payment-status';

export interface PaymentProps {
  id: string;
  provider: 'stripe' | 'mercadopago';
  amount: number;
  currency: string;
  status: PaymentStatus;
  externalId?: string;
  checkoutUrl?: string | null;
  clientSecret?: string | null;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Payment {
  private props: PaymentProps;

  constructor(props: PaymentProps) {
    this.props = { ...props };
  }

  get id(): string {
    return this.props.id;
  }

  get provider(): PaymentProps['provider'] {
    return this.props.provider;
  }

  get amount(): number {
    return this.props.amount;
  }

  get currency(): string {
    return this.props.currency;
  }

  get status(): PaymentStatus {
    return this.props.status;
  }

  get externalId(): string | undefined {
    return this.props.externalId;
  }

  get checkoutUrl(): string | null | undefined {
    return this.props.checkoutUrl;
  }

  get clientSecret(): string | null | undefined {
    return this.props.clientSecret;
  }

  get description(): string | null | undefined {
    return this.props.description;
  }

  get metadata(): Record<string, unknown> | null | undefined {
    return this.props.metadata;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  updateStatus(status: PaymentStatus): void {
    this.props.status = status;
    this.touch();
  }

  updateExternalReferences(params: {
    externalId?: string;
    checkoutUrl?: string | null;
    clientSecret?: string | null;
    metadata?: Record<string, unknown> | null;
  }): void {
    this.props.externalId = params.externalId ?? this.props.externalId;
    this.props.checkoutUrl = params.checkoutUrl ?? this.props.checkoutUrl;
    this.props.clientSecret = params.clientSecret ?? this.props.clientSecret;
    this.props.metadata = params.metadata ?? this.props.metadata;
    this.touch();
  }

  private touch(): void {
    this.props.updatedAt = new Date();
  }

  toJSON(): PaymentProps {
    return { ...this.props };
  }
}
