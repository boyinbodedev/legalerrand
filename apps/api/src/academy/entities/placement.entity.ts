import { Entity, Column, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Firm } from '../../users/entities/firm.entity';
import { JobListing } from './job-listing.entity';

export enum PlacementStatus {
  PENDING_INTERVIEW = 'pending_interview',
  OFFERED = 'offered',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
}

@Entity('placements')
export class Placement extends BaseEntity {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'student_id' })
  student: User;

  @ManyToOne(() => Firm, { nullable: true })
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @ManyToOne(() => JobListing, { nullable: true })
  @JoinColumn({ name: 'job_id' })
  job: JobListing;

  @Column({
    type: 'enum',
    enum: PlacementStatus,
    default: PlacementStatus.PENDING_INTERVIEW,
  })
  status: PlacementStatus;

  @Column({ type: 'timestamp', nullable: true })
  interviewDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  offerDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  startDate: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  agreedSalary: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  placementFeeCharged: number;

  @Column({ default: false })
  isFeePaid: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;
}
