import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from '../../users/entities/user.entity';
import { Firm } from '../../users/entities/firm.entity';

export enum JobType {
  INTERNSHIP = 'internship',
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CLINIC_PROJECT = 'clinic_project',
}

export enum JobStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSED = 'closed',
  FILLED = 'filled',
}

@Entity('job_listings')
export class JobListing extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({
    type: 'enum',
    enum: JobType,
    default: JobType.FULL_TIME,
  })
  type: JobType;

  @Column({
    type: 'enum',
    enum: JobStatus,
    default: JobStatus.OPEN,
  })
  status: JobStatus;

  @Column({ nullable: true })
  location: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  salaryRangeMin: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  salaryRangeMax: number;

  @ManyToOne(() => Firm, { nullable: true })
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'posted_by_id' })
  postedBy: User;

  @Column({ default: false })
  isAcademyExclusive: boolean;
}
