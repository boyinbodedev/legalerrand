import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document, DocumentType } from './entities/document.entity';
import { AiSession } from './entities/ai-session.entity';
import { Matter } from '../matters/entities/matter.entity';
import { AiService } from '../ai/ai.service';

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    @InjectRepository(AiSession)
    private readonly aiSessionRepository: Repository<AiSession>,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
  ) {}

  async createDraft(matterId: string, data: Partial<Document>) {
    const document = this.documentRepository.create({
      ...data,
      matter: { id: matterId } as Matter,
      docType: DocumentType.DRAFT,
      version: 1,
    });
    return this.documentRepository.save(document);
  }

  async createVersion(parentId: string, s3Key: string, fileName: string) {
    const parent = await this.documentRepository.findOne({ 
        where: { id: parentId },
        relations: ['matter']
    });
    if (!parent) throw new NotFoundException('Parent document not found');

    const version = this.documentRepository.create({
      matter: parent.matter,
      docType: DocumentType.VERSION,
      parentDocument: parent,
      version: parent.version + 1,
      s3Key,
      fileName,
    });

    // Update parent current version if needed or just keep linked
    return this.documentRepository.save(version);
  }

  async generateLegalDraft(matterId: string, prompt: string, context?: any) {
    // PRD: "D02 AI Drafting Workspace"
    // Enhancement: Add Nigerian legal context to the prompt
    const nigerianContext = `
      Draft this legal document according to Nigerian laws (CAMA 2020, Evidence Act, Rules of Professional Conduct for Legal Practitioners, etc.).
      Ensure terminology is consistent with Nigerian High Court Rules.
    `;
    
    const content = await this.aiService.generateText(`${nigerianContext}\n\nTask: ${prompt}\nContext: ${JSON.stringify(context)}`);
    
    // In a real app, we'd save this content to S3 and return a document record
    // Mocking S3 upload for now
    const s3Key = `drafts/${matterId}/${Date.now()}_ai_draft.docx`;
    
    const document = await this.createDraft(matterId, {
      fileName: 'AI Generated Draft.docx',
      s3Key,
      aiGenerated: true,
      aiPrompt: prompt,
      description: 'AI generated draft based on Nigerian legal precedents',
    });

    return { document, content };
  }

  async getMatterVault(matterId: string) {
    return this.documentRepository.find({
      where: { matter: { id: matterId } },
      order: { createdAt: 'DESC' }
    });
  }

  async getVersions(parentId: string) {
    return this.documentRepository.find({
      where: { parentDocument: { id: parentId } },
      order: { version: 'DESC' }
    });
  }

  async requestSignature(documentId: string, signerEmail: string) {
    const document = await this.documentRepository.findOne({ where: { id: documentId } });
    if (!document) throw new NotFoundException('Document not found');

    // PRD: "D04 E-signature & execution"
    // Mocking external e-signature request (e.g., DocuSign, HelloSign)
    const signingUrl = `https://legalerrand.com/sign/${document.id}?email=${signerEmail}`;
    
    return {
      success: true,
      message: `Signature request sent to ${signerEmail}`,
      signingUrl,
    };
  }

  async markAsSigned(documentId: string) {
    const document = await this.documentRepository.findOne({ where: { id: documentId } });
    if (!document) throw new NotFoundException('Document not found');

    document.signedAt = new Date();
    return this.documentRepository.save(document);
  }
}
