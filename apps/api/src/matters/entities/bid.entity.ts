import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Matter } from './matter.entity';

export enum BidStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

@Entity('bids')
export class Bid extends BaseEntity {
  @ManyToOne(() => Matter)
  matter: Matter;

  @ManyToOne(() => User)
  lawyer: User;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'text' })
  proposal: string;

  @Column({
    type: 'enum',
    enum: BidStatus,
    default: BidStatus.PENDING,
  })
  status: BidStatus;

  @Column({ nullable: true })
  timeline: string;

  @Column({ type: 'json', nullable: true })
  milestones: { title: string; amount: number }[];
}
