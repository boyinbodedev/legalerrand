import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from './user.entity';

export enum A2JStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('a2j_applications')
export class A2JApplication extends BaseEntity {
  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  annualIncome: number;

  @Column()
  employmentStatus: string;

  @Column({ nullable: true })
  idNumber: string; // BVN or NIN

  @Column({
    type: 'enum',
    enum: A2JStatus,
    default: A2JStatus.PENDING,
  })
  status: A2JStatus;

  @Column({ type: 'text', nullable: true })
  adminNotes: string;

  @Column({ default: false })
  isVerifiedByExternalService: boolean;
}