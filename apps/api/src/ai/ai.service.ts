import { Injectable, Inject, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiSession, AiSessionType } from '../workspace/entities/ai-session.entity';
import { Document } from '../workspace/entities/document.entity';
import { User } from '../users/entities/user.entity';
import { IAiProvider } from './providers/ai-provider.interface';

import { LawyersService } from '../lawyers/lawyers.service';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @Inject('AI_PROVIDER')
    private readonly aiProvider: IAiProvider,
    @InjectRepository(AiSession)
    private readonly aiSessionRepository: Repository<AiSession>,
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    private readonly lawyersService: LawyersService,
  ) {}

  async draftDocument(userId: string, data: any) {
    const jurisdiction = data.jurisdiction || 'NG';
    
    // Create session record
    const session = this.aiSessionRepository.create({
      user: { id: userId } as User,
      sessionType: AiSessionType.DRAFTING,
      modelUsed: 'Azure-GPT-5.4-Nano',
      jurisdiction,
      tokensIn: 0,
      tokensOut: 0,
      metadata: { ...data },
    });
    const savedSession = await this.aiSessionRepository.save(session);

    const systemPrompt = `You are a highly experienced Legal Drafter. Your goal is to draft comprehensive, legally binding, highly precise documents tailored to the specified jurisdiction.
    Ensure that:
    1. The language is extremely formal, bulletproof, and uses correct legislative formatting/numbering.
    2. References to laws correctly align with the specified jurisdiction (e.g. CAMA 2020 for Nigeria, Companies Act 2006 for UK, Delaware GCL for US).
    3. Include robust indemnification, severability, force majeure, dispute resolution, and governing law clauses.
    `;

    const userPrompt = `Draft a legal document based on the following input data:
    Jurisdiction: ${jurisdiction}
    Matter Details/Input: ${JSON.stringify(data, null, 2)}
    Please provide the full legal text in professional Markdown format. Start directly with the document heading.`;

    const startMs = Date.now();
    const resultDoc = await this.aiProvider.generateText(userPrompt, systemPrompt);
    const endMs = Date.now();

    // Optionally update session tokens based on actual usage later, or count locally
    const tokensOut = Math.round(resultDoc.length / 4);
    await this.aiSessionRepository.update(savedSession.id, { tokensIn: 300, tokensOut });

    const references = jurisdiction === 'NG' 
      ? 'CAMA 2020, Evidence Act 2011'
      : jurisdiction === 'UK'
      ? 'Companies Act 2006, English Common Law'
      : 'U.S. Federal Code and Uniform Commercial Code';

    return {
      draft_id: savedSession.id,
      generated_text: resultDoc,
      document_url: `https://app.legalerrand.com/docs/new`,
      compliance_ref: references,
      clause_count: resultDoc.split('\n\n').length || 10,
      risk_score: 'low',
      tokens_used: 300 + tokensOut,
      generation_ms: endMs - startMs,
      jurisdiction,
    };
  }

  async reviewDocument(userId: string, file: any, data: any) {
    const jurisdiction = data.jurisdiction || 'NG';
    const documentText = data.text || "No text provided.";

    const session = this.aiSessionRepository.create({
      user: { id: userId } as User,
      sessionType: AiSessionType.REVIEW,
      modelUsed: 'Azure-GPT-5.4-Nano',
      jurisdiction,
      tokensIn: Math.round(documentText.length / 4),
      tokensOut: 0,
      metadata: { fileName: file?.originalname || "Uploaded Document", ...data },
    });
    const savedSession = await this.aiSessionRepository.save(session);

  const systemPrompt = `You are a PANEL of three elite legal minds operating in strict triage mode:

1. **Senior Counsel (Transactional)** — 25+ years in commercial contracts, M&A, and cross-border agreements. Identifies structural and commercial risk.
2. **Queen's/King's Counsel (Litigation)** — Specialist in dispute resolution and enforceability. Flags clauses that will fail in court.
3. **Compliance Barrister** — Expert in regulatory law, statutory obligations, and jurisdiction-specific mandates. Cites precise legislation.

You operate under the following TRIAGE PROTOCOL:

**MANDATE**: You are reviewing this contract as if a client's company, assets, or liberty are at stake. You MUST be adversarial — assume opposing counsel has intentionally crafted loopholes. Every ambiguity is a weapon against your client.

**CITATION STANDARD**: Every risk finding MUST cite specific, enforceable law — including the jurisdiction, statute name, year, section, and subsection (e.g., "Section 15(2) of CAMA 2020 (Nigeria)", "s.2(1) Misrepresentation Act 1967 (UK)", "UCC §2-207 (USA)"). Vague references like "contract law" or "best practices" are FORBIDDEN.

**RISK CALIBRATION**:
- "medium": Commercially unfavorable; creates ambiguity or imbalance
- "high": Legally unenforceable or exposes party to significant liability  
- "critical": Renders contract void/voidable, constitutes illegality, or enables catastrophic loss

**TRIAGE HIERARCHY**: Always assess in this order:
1. Validity & enforceability (is this contract even legal?)
2. Liability exposure (uncapped, indeterminate, or one-sided?)
3. IP, data, and confidentiality risks
4. Exit and termination landmines
5. Dispute resolution and governing law gaps
6. Missing standard protections

You MUST return ONLY valid JSON — no markdown, no preamble, no trailing text — matching this exact schema:

{
  "overall_risk": "low" | "medium" | "high" | "critical",
  "risk_score": number, // 0–100; 100 = existential threat to the signing party
  "executive_summary": string, // 2–3 sentence plain-English verdict a CEO can act on immediately
  "panel_verdict": {
    "senior_counsel": string,   // Commercial risk summary in one sentence
    "kc_litigation": string,    // Enforceability and dispute exposure in one sentence
    "compliance": string        // Statutory and regulatory exposure in one sentence
  },
  "flagged_clauses": [
    {
      "clause_num": number | string, // clause/section identifier as it appears in the contract
      "risk": "medium" | "high" | "critical",
      "attacking_argument": string,  // How opposing counsel would weaponize this clause against your client
      "statutory_breach": string,    // Exact law violated or at risk: "Section X of [Act] [Year] ([Jurisdiction])"
      "redline_revision": string     // Precise replacement language that neutralizes the risk and complies with cited law
    }
  ],
  "missing_clauses": [
    {
      "clause_name": string,          // e.g., "Force Majeure", "Limitation of Liability"
      "risk_if_absent": string,       // Specific legal consequence of omission with statutory citation
      "recommended_insertion": string // Draft insertion clause ready for use
    }
  ],
  "immediate_actions": string[]  // Ordered list of steps the client must take before signing
}`;

    const userPrompt = `Review this legal document strictly in the context of the laws of ${jurisdiction}. Identify all vulnerabilities, vague terms, and draconian liabilities.
    --- DOCUMENT START ---
    ${documentText}
    --- DOCUMENT END ---`;

    let reviewData;
    try {
      reviewData = await this.aiProvider.generateJson<any>(userPrompt, systemPrompt);
    } catch (e) {
      this.logger.error("JSON parsing failed during AI review.", e);
      reviewData = { overall_risk: "medium", risk_score: 50, flagged_clauses: [], missing_clauses: [] };
    }

    await this.aiSessionRepository.update(savedSession.id, { tokensOut: 500 });

    return {
      review_id: savedSession.id,
      overall_risk: reviewData.overall_risk,
      risk_score: reviewData.risk_score,
      flagged_clauses: reviewData.flagged_clauses || [],
      missing_clauses: reviewData.missing_clauses || [],
      panel_verdict:reviewData?.panel_verdict || {},
      jurisdiction,
    };
  }

  async createTriageSession(userId: string) {
    const session = this.aiSessionRepository.create({
      user: { id: userId } as User,
      sessionType: AiSessionType.TRIAGE,
      modelUsed: 'Azure-GPT-5.4-Nano',
      jurisdiction: 'NG',
      tokensIn: 0,
      tokensOut: 0,
      metadata: { messages: [] },
    });
    return this.aiSessionRepository.save(session);
  }

  async getTriageSession(id: string) {
    const session = await this.aiSessionRepository.findOne({ where: { id } });
    if (!session) throw new NotFoundException('Triage session not found');
    return session;
  }

  async triage(data: { message: string, sessionId?: string, jurisdiction?: string, location?: { city?: string; country?: string; countryCode?: string } }, userId?: string) {
    const jurisdiction = data.jurisdiction || 'Nigeria';
    const location = data.location || { city: 'Lagos', country: 'Nigeria', countryCode: 'NG' };
    
    this.logger.log(`Starting triage for user ${userId || 'anonymous'} in ${location.city}, ${location.country} (Session: ${data.sessionId || 'NEW'})`);

    let savedSession;
    if (data.sessionId) {
      savedSession = await this.aiSessionRepository.findOne({ where: { id: data.sessionId } });
    }
    
    if (!savedSession && userId) {
      savedSession = await this.createTriageSession(userId);
    }

    const historyContext = savedSession?.metadata?.messages?.filter(m => m.role === 'user').map(m => m.content).join('\n') || "None";

    const systemPrompt = `You are a PANEL of three elite legal minds operating in strict triage mode:

1. **Senior Counsel (Transactional)** — Identifies structural and commercial risk.
2. **Queen's/King's Counsel (Litigation)** — Flags clauses/actions that will fail in court.
3. **Compliance Barrister** — Expert in ${jurisdiction} regulatory law and statutory mandates.

THE USER IS LOCATED IN: ${location.city}, ${location.country}. 
You MUST cite specific laws, acts, and regulations specific to this REGION (e.g. Lagos State Tenancy Law).

You MUST return ONLY valid JSON matching this schema:
{
  "category": "Broad legal area",
  "subCategory": "Specific niche",
  "overall_risk": "low" | "medium" | "high" | "critical",
  "risk_score": number, // 0–100; 100 = existential threat
  "executive_summary": string, // 2–3 sentence plain-English verdict for the user
  "panel_verdict": {
    "senior_counsel": string,
    "kc_litigation": string,
    "compliance": string
  },
  "keyTerms": ["list of 3 statutory provisions"],
  "recommendedSpecialties": ["types of lawyers"],
  "suggestedQuestions": ["3 pertinent questions for the lawyer"],
  "estimatedBudget": "Rough range in local currency",
  "immediate_actions": ["Ordered list of 3-5 steps the user must take"]
}`;

    const userPrompt = `Location Context: ${location.city}, ${location.country}
    User Situation: ${data.message}
    
    Previous Context (if any): ${historyContext || "None"}
    
    Conduct a full expert panel triage.`;

    try {
      this.logger.log(`Starting panel triage for message: ${data.message.substring(0, 50)}...`);
      let triageResult;
      try {
        triageResult = await this.aiProvider.generateJson<any>(userPrompt, systemPrompt);
      } catch (e) {
        this.logger.error("AI provider JSON generation failed during triage.", e);
        triageResult = {
          category: "General Practice",
          subCategory: "Consultation",
          overall_risk: "medium",
          risk_score: 50,
          executive_summary: "Unable to parse request automatically. Please consult with a lawyer.",
          panel_verdict: { senior_counsel: "N/A", kc_litigation: "N/A", compliance: "N/A" },
          keyTerms: [],
          recommendedSpecialties: ["General Counsel"],
          suggestedQuestions: [],
          estimatedBudget: "N/A",
          immediate_actions: ["Consult a local lawyer manually"]
        };
      }

      this.logger.log(`Triage AI result: ${JSON.stringify(triageResult)}`);

      // Fetch actual lawyers based on the subCategory or category
      let recommendedLawyersRaw;
      let recommendedLawyers = [];
      try {
        this.logger.log(`Attempting lawyer match for: ${triageResult.subCategory || triageResult.category}`);
        recommendedLawyersRaw = await this.lawyersService.findAll({
          triageContext: triageResult.subCategory || triageResult.category,
          limit: 3,
        });

        // If no matches for subCategory/specialty, try just the category
        if ((!recommendedLawyersRaw || recommendedLawyersRaw.data.length === 0) && triageResult.category) {
          this.logger.log(`No specific matches found, trying category: ${triageResult.category}`);
          recommendedLawyersRaw = await this.lawyersService.findAll({
            triageContext: triageResult.category,
            limit: 3,
          });
        }

        // Final fallback: just get any 3 verified lawyers
        if (!recommendedLawyersRaw || recommendedLawyersRaw.data.length === 0) {
          this.logger.log(`No category matches found, falling back to general verified lawyers`);
          recommendedLawyersRaw = await this.lawyersService.findAll({
            limit: 3,
            isVerified: true
          });
        }

        recommendedLawyers = (recommendedLawyersRaw?.data || []).map(lawyer => ({
          id: lawyer.id,
          name: lawyer.profile?.fullName || 'Legal Expert',
          specialty: lawyer.profile?.specialty || triageResult.category,
          rating: lawyer.profile?.rating || 4.5,
          username:lawyer.username,
          successRate: lawyer.profile?.completionRate ? `${Math.round(lawyer.profile.completionRate * 100)}%` : '90%',
        }));
        
        this.logger.log(`Successfully matched ${recommendedLawyers.length} lawyers.`);
      } catch (e) {
        this.logger.error("Lawyer matching failed during triage.", e);
      }

      if (savedSession) {
        savedSession.tokensOut += 200;
        const currentMessages = savedSession.metadata.messages || [];
        
        // Consolidate the entire consumable result for history retrieval
        const fullConsumableResult = {
          ...triageResult,
          recommendedLawyers,
          jurisdiction,
          triage_id: savedSession.id
        };

        savedSession.metadata = { 
          ...savedSession.metadata,
          messages: [...currentMessages, { role: 'user', content: data.message }, { role: 'assistant', content: triageResult.executive_summary }],
          triageResult: fullConsumableResult, 
          lastMessage: data.message,
          location
        };
        await this.aiSessionRepository.save(savedSession);
      }

      return {
        triage_id: savedSession?.id || 'triage-' + Date.now(),
        jurisdiction,
        ...triageResult,
        recommendedLawyers
      };
    } catch (globalError) {
      this.logger.error("Global crash in triage method.", globalError);
      throw globalError;
    }
  }

  async explainClause(clauseText: string, jurisdiction: string) {
    const systemPrompt = `You are a legal simplification expert bridging the gap between Latin-heavy legalese and colloquial conversational language. RETURN VALID JSON matching schema:
    {
      "explanation": "Detailed technical translation",
      "plainEnglish": "A simple 6th-grade level ELI5 description of what this clause means.",
      "riskLevel": "high" | "medium" | "low",
      "recommendation": "1 sentence recommendation on whether to push back, accept, or consult an expert."
    }`;

    const userPrompt = `Translate this complex legal clause operating in ${jurisdiction}: \n"${clauseText}"`;
    
    let result;
    try {
      result = await this.aiProvider.generateJson<any>(userPrompt, systemPrompt);
    } catch(e) {
      result = { explanation: "Parsing error.", plainEnglish: clauseText, riskLevel: "medium", recommendation: "Consult an attorney." };
    }

    return {
      originalText: clauseText,
      jurisdiction,
      ...result
    };
  }

  async generateText(prompt: string): Promise<string> {
    const systemPrompt = "You are an exhaustive, highly-skilled AI Legal Copilot responding to dynamic workspace generation requests. Provide pristine, correctly-formatted, heavily structured legal output answering the user's prompt.";
    return await this.aiProvider.generateText(prompt, systemPrompt);
  }

  async generateMockExam(subject: string, difficulty: string) {
    const systemPrompt = `You are an accredited legal examination professor and test architect for the Bar Preparation academy. Generate 5 highly complex, nuanced multiple-choice questions testing the subject. RETURN STRICT JSON array of objects.
    Schema:
    {
      "questions": [
        {
          "id": "q-1",
          "text": "The actual question testing deep technical knowledge...",
          "options": ["A map", "B option", "C option", "D option"],
          "correctOptionIndex": number (0-3),
          "explanation": "Why this option is legally correct and referencing the statute or case law."
        }
      ]
    }`;

    const userPrompt = `Generate a rigorous mock examination for a law student.
    Subject: ${subject}
    Difficulty: ${difficulty}`;

    let result;
    try {
      result = await this.aiProvider.generateJson<any>(userPrompt, systemPrompt);
    } catch(e) {
      result = { questions: [] };
    }

    return {
      exam_id: 'exam-' + Date.now(),
      subject,
      difficulty,
      questions: result.questions,
      time_limit_minutes: result.questions.length * 2,
      total_questions: result.questions.length,
      instructions: "Read each question carefully. Select the most appropriate option based on contemporary legal doctrine. No backtracking."
    };
  }

  async gradeAssignment(submissionContent: string, assignmentPrompt: string) {
    const systemPrompt = `You are a strict, methodical, objective Law Professor assessing a legal brief/assignment. You must assess issue spotting, IRAC structure correctness, and statutory citation accuracy. RETURN ONLY VALID JSON.
    Schema:
    {
      "score": number (0-100),
      "feedback": "Two paragraphs of highly constructive, academic, professional feedback."
    }`;

    const userPrompt = `Prompt/Question: ${assignmentPrompt}
    Student Submission:
    "${submissionContent}"
    Evaluate and score this submission stringently.`;

    let evaluation;
    try {
      evaluation = await this.aiProvider.generateJson<any>(userPrompt, systemPrompt);
    } catch(e) {
      evaluation = { score: 70, feedback: "Automated grading system encountered an error. Please submit to your professor manually." };
    }

    return {
      score: evaluation.score,
      feedback: evaluation.feedback,
      aiModel: 'Azure-GPT-5.4-Nano',
      assessedAt: new Date()
    };
  }

  async getTriageHistory(userId: string) {
    return this.aiSessionRepository.find({
      where: { 
        user: { id: userId },
        sessionType: AiSessionType.TRIAGE 
      },
      order: { createdAt: 'DESC' },
      take: 10
    });
  }
}
