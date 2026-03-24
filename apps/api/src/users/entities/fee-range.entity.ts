import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';

export enum Currency {
  NGN = 'NGN',
  USD = 'USD',
  GBP = 'GBP',
  EUR = 'EUR',
}

@Entity('fee_ranges')
export class FeeRange extends BaseEntity {
  @Column()
  label: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  minAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  maxAmount: number;

  @Column({
    type: 'enum',
    enum: Currency,
    default: Currency.NGN,
  })
  currency: Currency;
}
