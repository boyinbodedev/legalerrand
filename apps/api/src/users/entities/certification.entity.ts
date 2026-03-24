import { Entity, Column, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Profile } from './profile.entity';

@Entity('certifications')
export class Certification extends BaseEntity {
  @Column()
  title: string;

  @Column()
  institution: string;

  @Column()
  year: string;

  @ManyToOne(() => Profile, (profile) => profile.certifications)
  profile: Profile;
}
