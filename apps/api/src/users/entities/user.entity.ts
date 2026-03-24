import { Entity, Column, OneToOne, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Profile } from './profile.entity';
import { Firm } from './firm.entity';

export enum UserRole {
  LAWYER = 'lawyer',
  CLIENT = 'client',
  ADMIN = 'admin',
  STUDENT = 'student',
  FIRM = 'firm',
}
@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  username: string;

  @Column({ select: false }) // Don't return password by default
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.CLIENT,
  })
  role: UserRole;

  @Column({ default: true })
  isActive: boolean;

  @OneToOne(() => Profile, (profile) => profile.user, { cascade: true })
  profile: Profile;

  @ManyToOne(() => Firm, (firm) => firm.associates)
  @JoinColumn({ name: 'firm_id' })
  firm: Firm;
}
