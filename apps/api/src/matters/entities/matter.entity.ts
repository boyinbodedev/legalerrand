import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Firm } from '../../users/entities/firm.entity';
import { Message } from './message.entity';
import { Bid } from './bid.entity';

export enum MatterStatus {
  OPEN = 'open',
  ESCROWED = 'escrowed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CLOSED = 'closed',
  ON_HOLD = 'on_hold',
  CANCELLED = 'cancelled',
}

export enum MatterType {
  LITIGATION = 'litigation',
  ADVISORY = 'advisory',
  TRANSACTIONAL = 'transactional',
  REGULATORY = 'regulatory',
  RETAINER = 'retainer',
  PRO_BONO = 'pro_bono',
}

export enum BillingArrangement {
  FIXED_FEE = 'fixed_fee',
  HOURLY_RATE = 'hourly_rate',
  RETAINER = 'retainer',
  CONTINGENCY = 'contingency',
  NO_FEE = 'no_fee',
}

@Entity('matters')
export class Matter extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ unique: true, nullable: true })
  matterNumber: string;

  @Column({
    type: 'enum',
    enum: MatterType,
    nullable: true,
  })
  matterType: MatterType;

  @Column({ nullable: true })
  practiceArea: string;

  @Column({
    type: 'enum',
    enum: MatterStatus,
    default: MatterStatus.OPEN,
  })
  status: MatterStatus;

  @Column({
    type: 'enum',
    enum: BillingArrangement,
    nullable: true,
  })
  billingArrangement: BillingArrangement;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  budget: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  escrowBalance: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.12 })
  commissionRate: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  commissionAmount: number;

  @Column({ default: false })
  conflictCheckPassed: boolean;

  @ManyToOne(() => User)
  client: User;

  @ManyToOne(() => User)
  lawyer: User;

  @ManyToOne(() => Firm)
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'responsible_partner_id' })
  responsiblePartner: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'supervising_associate_id' })
  supervisingAssociate: User;

  @OneToMany(() => Message, (message) => message.matter)
  messages: Message[];

  @OneToMany(() => Bid, (bid) => bid.matter)
  bids: Bid[];
}
