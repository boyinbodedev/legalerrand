import { Entity, Column, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Course } from './course.entity';
import { Submission } from './submission.entity';

@Entity('assignments')
export class Assignment extends BaseEntity {
  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @ManyToOne(() => Course, (course) => course.assignments)
  course: Course;

  @OneToMany(() => Submission, (submission) => submission.assignment)
  submissions: Submission[];
}
