import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { TrustAccount } from './trust-account.entity';
import { User } from '../../users/entities/user.entity';

export enum TrustTransactionType {
  DEPOSIT = 'deposit',
  DISBURSEMENT = 'disbursement',
  FEE_TRANSFER = 'fee_transfer',
  REFUND = 'refund',
}

@Entity('trust_transactions')
export class TrustTransaction extends BaseEntity {
  @Column({
    type: 'enum',
    enum: TrustTransactionType,
  })
  type: TrustTransactionType;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number;

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({ nullable: true })
  reference: string;

  @Column({ type: 'timestamp' })
  date: Date;

  @ManyToOne(() => TrustAccount, (account) => account.transactions)
  @JoinColumn({ name: 'trust_account_id' })
  trustAccount: TrustAccount;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'performed_by_id' })
  performedBy: User;

  @Column({ nullable: true })
  externalReference: string; // e.g., Bank transaction ID
}
