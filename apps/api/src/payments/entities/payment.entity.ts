import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Matter } from '../../matters/entities/matter.entity';
import { User } from '../../users/entities/user.entity';

export enum PaymentDirection {
  INBOUND = 'inbound', // Client to LegalErrand Escrow
  OUTBOUND = 'outbound', // LegalErrand to Lawyer
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  ESCROW_HELD = 'escrow_held',
  RELEASED = 'released',
}

@Entity('payments')
export class Payment extends BaseEntity {
  @ManyToOne(() => Matter)
  @JoinColumn({ name: 'matter_id' })
  matter: Matter;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'receiver_id' })
  receiver: User;

  @Column({ unique: true })
  paystackReference: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: PaymentDirection,
  })
  direction: PaymentDirection;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Column({ type: 'datetime', nullable: true })
  escrowHeldAt: Date;

  @Column({ type: 'datetime', nullable: true })
  releasedAt: Date;

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
