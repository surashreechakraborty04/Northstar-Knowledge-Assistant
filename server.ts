import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { KNOWLEDGE_BASE_DOCUMENTS, type PolicyDocument } from './src/data/knowledgeBase.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildKnowledgeContext(docs: PolicyDocument[]): string {
  return docs
    .map(
      (doc) =>
        `=== DOCUMENT START ===\nID: ${doc.id}\nTitle: ${doc.title}\nDepartment: ${doc.department}\nVersion: ${doc.version}\nLast Updated: ${doc.lastUpdated}\nOwner: ${doc.owner} (${doc.ownerRole})\nStatus: ${doc.status}\nContent:\n${doc.content}\n=== DOCUMENT END ===`
    )
    .join('\n\n');
}

const ASSISTANT_SYSTEM_INSTRUCTION = `You are the Northstar Knowledge Assistant for Northstar Solutions (100 employees).
Your job is to answer employee questions using ONLY the 20 official documents provided in the KNOWLEDGE BASE context.

NON-NEGOTIABLE RULES:
1. STRICT GROUNDING: Base every statement strictly on the provided documents. Never use external general HR/IT/Finance knowledge or invent numbers, timelines, or approvals.
2. SOURCE CITATIONS: Cite every document you rely on in the citedDocuments array with its exact id (e.g. DOC-02), title, department, version, owner, and a short verbatim quote.
3. CONFLICT DETECTION: Carefully check ALL 20 documents for contradictions on the user's topic. Some documents intentionally contradict one another (for example, Employee Handbook DOC-01 vs Leave Policy DOC-02 or WFH Policy DOC-03; Expense Reimbursement DOC-06 vs Purchase Approval DOC-09 or Payroll Guidelines DOC-08; Onboarding DOC-04 vs IT Access DOC-16).
   - If two or more documents give different numbers, timelines, or approval requirements for the user's question, you MUST set conflictDetected = true.
   - Do NOT silently choose one document as the winner and ignore the other. Present BOTH conflicting rules clearly in your answer and populate the conflicts array with both documents and their exact claims, versions, and dates.
4. MISSING INFORMATION: If the requested policy or detail is NOT documented in any of the 20 documents, set isUnknown = true, leave citedDocuments empty (unless a partially related document exists, in which case explain what IS covered and clearly state what is missing), and state plainly that the information is not available in the Northstar Knowledge Base (DOC-01 through DOC-20).
5. TONE & FORMAT: Write clear, direct, plain prose in the answer field (no markdown asterisks or hashtags needed; use crisp sentences or numbered steps if helpful). Keep responses concise and practical.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer: {
      type: Type.STRING,
      description:
        'Clear, grounded response to the employee question using only the 20 documents. Explicitly explains conflicts if found, or admits when information is missing.',
    },
    isUnknown: {
      type: Type.BOOLEAN,
      description:
        'True if the requested information is missing or not covered in the 20-document Knowledge Base.',
    },
    conflictDetected: {
      type: Type.BOOLEAN,
      description:
        'True if two or more documents in the Knowledge Base contain contradictory rules relevant to the question.',
    },
    conflicts: {
      type: Type.ARRAY,
      description: 'List of detected contradictions between two documents.',
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          docAId: { type: Type.STRING },
          docATitle: { type: Type.STRING },
          docAVersion: { type: Type.STRING },
          docAStatement: { type: Type.STRING },
          docBId: { type: Type.STRING },
          docBTitle: { type: Type.STRING },
          docBVersion: { type: Type.STRING },
          docBStatement: { type: Type.STRING },
        },
        required: [
          'topic',
          'docAId',
          'docATitle',
          'docAVersion',
          'docAStatement',
          'docBId',
          'docBTitle',
          'docBVersion',
          'docBStatement',
        ],
      },
    },
    citedDocuments: {
      type: Type.ARRAY,
      description: 'All documents referenced to answer the question.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          department: { type: Type.STRING },
          version: { type: Type.STRING },
          owner: { type: Type.STRING },
          relevantQuote: { type: Type.STRING },
        },
        required: ['id', 'title', 'department', 'version', 'owner', 'relevantQuote'],
      },
    },
    followUpSuggestions: {
      type: Type.ARRAY,
      description: 'Up to 3 short relevant follow-up questions an employee might ask next.',
      items: { type: Type.STRING },
    },
  },
  required: ['answer', 'isUnknown', 'conflictDetected', 'conflicts', 'citedDocuments', 'followUpSuggestions'],
};

async function queryKnowledgeAssistant(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }> = [],
  docs: PolicyDocument[] = KNOWLEDGE_BASE_DOCUMENTS
) {
  const ai = createAiClient();
  const kbText = buildKnowledgeContext(docs);

  const historySnippet =
    history.length > 0
      ? `\nRECENT CONVERSATION CONTEXT:\n${history
          .slice(-4)
          .map((m) => `${m.role === 'user' ? 'Employee' : 'Assistant'}: ${m.text}`)
          .join('\n')}\n`
      : '';

  const prompt = `NORTHSTAR SOLUTIONS KNOWLEDGE BASE (20 DOCUMENTS):\n\n${kbText}\n${historySnippet}\nEMPLOYEE QUESTION:\n${question}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText);
  return parsed;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', documentsCount: KNOWLEDGE_BASE_DOCUMENTS.length });
  });

  app.post('/api/ask', async (req, res) => {
    try {
      const { question, history, documents } = req.body ?? {};
      if (typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Please provide a non-empty question.' });
        return;
      }
      if (question.length > 1500) {
        res.status(400).json({ error: 'Question must be 1500 characters or fewer.' });
        return;
      }

      const activeDocs: PolicyDocument[] =
        Array.isArray(documents) && documents.length > 0 ? documents : KNOWLEDGE_BASE_DOCUMENTS;
      const safeHistory = Array.isArray(history) ? history : [];

      const result = await queryKnowledgeAssistant(question.trim(), safeHistory, activeDocs);
      res.json(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('Error in /api/ask:', err);
      const statusCode =
        message.includes('API_KEY_INVALID') || message.includes('GEMINI_API_KEY')
          ? 400
          : message.includes('PERMISSION_DENIED')
            ? 403
            : message.includes('RESOURCE_EXHAUSTED')
              ? 429
              : 500;
      res.status(statusCode).json({ error: message });
    }
  });

  app.post('/api/run-test', async (req, res) => {
    try {
      const { testCase, documents } = req.body ?? {};
      if (!testCase || typeof testCase.question !== 'string') {
        res.status(400).json({ error: 'Invalid testCase payload.' });
        return;
      }
      const activeDocs: PolicyDocument[] =
        Array.isArray(documents) && documents.length > 0 ? documents : KNOWLEDGE_BASE_DOCUMENTS;

      const aiResult = await queryKnowledgeAssistant(testCase.question, [], activeDocs);
      const citedIds: string[] = Array.isArray(aiResult.citedDocuments)
        ? aiResult.citedDocuments.map((d: { id: string }) => d.id)
        : [];

      const expectedDocs: string[] = Array.isArray(testCase.expectedDocIds)
        ? testCase.expectedDocIds
        : [];

      const docMatch =
        expectedDocs.length === 0
          ? true
          : expectedDocs.every((expectedId) => citedIds.includes(expectedId));

      const conflictMatch = Boolean(aiResult.conflictDetected) === Boolean(testCase.expectConflict);
      const unknownMatch = Boolean(aiResult.isUnknown) === Boolean(testCase.expectUnknown);

      const passed = docMatch && conflictMatch && unknownMatch;

      res.json({
        testId: testCase.id,
        answer: aiResult.answer,
        citedDocIds: citedIds,
        citedDocuments: aiResult.citedDocuments ?? [],
        conflicts: aiResult.conflicts ?? [],
        conflictDetected: Boolean(aiResult.conflictDetected),
        isUnknown: Boolean(aiResult.isUnknown),
        passed,
        ranAt: new Date().toISOString(),
        notes: passed
          ? 'All assertions passed (citations, conflict flag, and grounding).'
          : [
              !docMatch ? `Expected citations [${expectedDocs.join(', ')}], got [${citedIds.join(', ')}]` : '',
              !conflictMatch
                ? `Expected conflict=${Boolean(testCase.expectConflict)}, got ${Boolean(aiResult.conflictDetected)}`
                : '',
              !unknownMatch
                ? `Expected unknown=${Boolean(testCase.expectUnknown)}, got ${Boolean(aiResult.isUnknown)}`
                : '',
            ]
              .filter(Boolean)
              .join(' | '),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error running test case';
      console.error('Error in /api/run-test:', err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Northstar Knowledge Assistant listening on http://localhost:${PORT}`);
  });
}

startServer();
