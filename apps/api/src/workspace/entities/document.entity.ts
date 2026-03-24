import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/database/base.entity';
import { Matter } from '../../matters/entities/matter.entity';

export enum DocumentType {
  VAULT = 'vault',
  DRAFT = 'draft',
  VERSION = 'version',
  TEMPLATE = 'template',
}

@Entity('documents')
export class Document extends BaseEntity {
  @ManyToOne(() => Matter)
  @JoinColumn({ name: 'matter_id' })
  matter: Matter;

  @Column({
    type: 'enum',
    enum: DocumentType,
    default: DocumentType.DRAFT,
  })
  docType: DocumentType;

  @Column()
  s3Key: string;

  @Column({ nullable: true })
  hashSha256: string;

  @Column({ type: 'int', default: 1 })
  version: number;

  @ManyToOne(() => Document, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parentDocument: Document;

  @Column({ type: 'datetime', nullable: true })
  signedAt: Date;

  @Column({ default: false })
  aiGenerated: boolean;

  @Column({ type: 'text', nullable: true })
  aiPrompt: string;

  @Column({ nullable: true })
  fileName: string;

  @Column({ type: 'text', nullable: true })
  description: string;
}
