import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Firm } from '../../users/entities/firm.entity';
import { User } from '../../users/entities/user.entity';
import { TrustTransaction } from './trust-transaction.entity';

@Entity('trust_accounts')
export class TrustAccount extends BaseEntity {
  @Column()
  accountName: string;

  @Column({ unique: true })
  accountNumber: string; // Internal virtual account number for tracking

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance: number;

  @ManyToOne(() => Firm)
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'client_id' })
  client: User;

  @OneToMany(() => TrustTransaction, (transaction) => transaction.trustAccount)
  transactions: TrustTransaction[];
}
