import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Profile } from './profile.entity';

@Entity('case_histories')
export class CaseHistory extends BaseEntity {
  @Column()
  title: string;

  @Column()
  outcome: string;

  @Column()
  year: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToOne(() => Profile, (profile) => profile.caseHistories)
  profile: Profile;
}
