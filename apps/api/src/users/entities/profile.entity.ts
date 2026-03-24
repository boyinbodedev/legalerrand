import { Entity, Column, OneToOne, JoinColumn, Index, BeforeInsert, BeforeUpdate, OneToMany, ManyToMany, JoinTable, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { User } from './user.entity';
import { CaseHistory } from './case-history.entity';
import { Certification } from './certification.entity';
import { PracticeArea } from './practice-area.entity';
import { FeeRange } from './fee-range.entity';

export enum VerificationStatus {
  UNSUBMITTED = 'UNSUBMITTED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export enum SubscriptionTier {
  FREE = 'FREE',
  PRO = 'PRO',
  FIRM = 'FIRM',
  STUDENT = 'STUDENT',
}

@Entity('profiles')
export class Profile extends BaseEntity {
  @Index({ unique: true })
  @Column({ unique: true, nullable: true })
  slug: string;

  @Column({ nullable: true })
  fullName: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ nullable: true })
  specialty: string;

  @Column({ nullable: true })
  barNumber: string; 

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  zipCode: string;

  @Column({ nullable: true })
  country: string;

  @Column({ nullable: true })
  latitude: string;

  @Column({ nullable: true })
  longitude: string;

  @Column({
    type: 'enum',
    enum: VerificationStatus,
    default: VerificationStatus.UNSUBMITTED,
  })
  verificationStatus: VerificationStatus;

  @Column({
    type: 'enum',
    enum: SubscriptionTier,
    default: SubscriptionTier.FREE,
  })
  subscriptionTier: SubscriptionTier;

  @Column({ type: 'json', nullable: true })
  identityDocument: { type: string; url: string; number: string };

  @Column({ type: 'json', nullable: true })
  licenseDocument: { url: string; expiryDate: string };

  @ManyToMany(() => PracticeArea, (area) => area.profiles)
  @JoinTable({ name: 'profile_practice_areas' })
  practiceAreas: PracticeArea[];

  @Column({ nullable: true })
  bvn: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 25000.00 })
  baseHourlyRate: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ nullable: true, default: '2h' })
  responseTime: string;

  @Column({ type: 'float', default: 1.0 })
  completionRate: number;

  @Column({ type: 'float', default: 0.0 })
  repeatClientRate: number;

  @ManyToOne(() => FeeRange)
  feeRange: FeeRange;

  @Column({ type: 'json', nullable: true })
  languages: string[];

  @Column({ default: false })
  isProBono: boolean;

  @Column({ type: 'int', default: 0 })
  yearsOfExperience: number;

  @Column({ type: 'int', nullable: true })
  callYear: number;

  @Column({ type: 'json', nullable: true })
  jurisdictions: string[];

  @Column({ nullable: true, default: 'Available' })
  availabilityStatus: string;

  @Column({ type: 'json', nullable: true })
  availabilityRules: any;

  @OneToMany(() => Certification, (cert) => cert.profile)
  certifications: Certification[];

  @OneToMany(() => CaseHistory, (caseHistory) => caseHistory.profile)
  caseHistories: CaseHistory[];

  @OneToOne(() => User, (user) => user.profile)
  @JoinColumn()
  user: User;

  @BeforeInsert()
  @BeforeUpdate()
  generateSlug() {
    if (this.fullName && !this.slug) {
      this.slug = this.fullName
        .toLowerCase()
        .replace(/[^\w ]+/g, '')
        .replace(/ +/g, '-');
    }
  }
}
