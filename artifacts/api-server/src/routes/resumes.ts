import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { db } from "@workspace/db";
import { resumeAnalysesTable } from "@workspace/db";
import { AnalyzeResumeBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";
import { eq, and, desc, avg, max } from "drizzle-orm";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  const { userId } = req.auth ?? {};
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

async function buildAnalysisPrompt(resumeText: string, mode: string, targetRole?: string): Promise<string> {
  const modeInstructions =
    mode === "roast"
      ? `
You are a brutally honest but witty resume critic. Your job is to roast this resume with sharp, comedic observations — but NEVER be mean about the person, only about the writing and presentation.
Each critique MUST be paired with a specific, actionable fix. Think "The Office meets a top recruiter."

Return a JSON object with exactly this structure:
{
  "score": {
    "clarity": <0-100>,
    "impact": <0-100>,
    "specificity": <0-100>,
    "formatting": <0-100>,
    "targeting": <0-100>,
    "total": <0-100>
  },
  "shareableLine": "<one knockout funny line that summarizes the resume, max 120 chars>",
  "roasts": [
    {
      "section": "<section name>",
      "roast": "<the comedic critique>",
      "fix": "<specific actionable fix>"
    }
  ]
}

Generate 5-8 roasts. Make the shareableLine genuinely funny and shareable (e.g., "this resume is one buzzword away from being written by ChatGPT itself").
`
      : `
You are a senior career coach and recruiter giving honest, polite, constructive feedback. Analyze this resume section by section.

Return a JSON object with exactly this structure:
{
  "score": {
    "clarity": <0-100>,
    "impact": <0-100>,
    "specificity": <0-100>,
    "formatting": <0-100>,
    "targeting": <0-100>,
    "total": <0-100>
  },
  "shareableLine": "<one memorable summary line about the resume, max 120 chars>",
  "sectionFeedback": [
    {
      "section": "<section name>",
      "feedback": "<polite, specific feedback>",
      "score": <0-100>
    }
  ],
  "bulletRewrites": [
    {
      "original": "<exact original bullet>",
      "rewritten": "<improved version with stronger verbs, metrics, specificity>",
      "explanation": "<why this is better>"
    }
  ],
  "missingSections": ["<section name>"],
  "atsKeywords": ${targetRole ? `["<keyword present or missing for role: ${targetRole}>"]` : "[]"}
}

Provide feedback for all major sections found. Rewrite the 3 weakest bullets. List any sections that should be added.
${targetRole ? `Perform ATS keyword analysis for the target role: ${targetRole}. List both found and missing relevant keywords.` : ""}
`;

  return `${modeInstructions}

RESUME TEXT:
${resumeText}

Respond with ONLY valid JSON. No markdown, no explanation outside the JSON.`;
}

router.post("/resumes/analyze", async (req, res) => {
  const parsed = AnalyzeResumeBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const { resumeText, mode, targetRole } = parsed.data;

  if (!resumeText || resumeText.trim().length < 50) {
    return res.status(400).json({ error: "Resume text is too short. Please provide more content." });
  }

  const prompt = await buildAnalysisPrompt(resumeText, mode, targetRole);

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = completion.choices[0]?.message?.content ?? "";
  let analysisData: any;

  try {
    const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
    analysisData = JSON.parse(cleaned);
  } catch {
    return res.status(500).json({ error: "Failed to parse AI response" });
  }

  const id = uuidv4();
  const { userId } = (req as any).auth ?? {};

  const total = Math.round(
    (analysisData.score.clarity +
      analysisData.score.impact +
      analysisData.score.specificity +
      analysisData.score.formatting +
      analysisData.score.targeting) / 5
  );

  const row = {
    id,
    userId: userId ?? null,
    mode,
    resumeText,
    targetRole: targetRole ?? null,
    scoreClarity: analysisData.score.clarity,
    scoreImpact: analysisData.score.impact,
    scoreSpecificity: analysisData.score.specificity,
    scoreFormatting: analysisData.score.formatting,
    scoreTargeting: analysisData.score.targeting,
    scoreTotal: total,
    shareableLine: analysisData.shareableLine,
    roasts: analysisData.roasts ?? null,
    sectionFeedback: analysisData.sectionFeedback ?? null,
    bulletRewrites: analysisData.bulletRewrites ?? null,
    missingSections: analysisData.missingSections ?? null,
    atsKeywords: analysisData.atsKeywords ?? null,
    saved: false,
  };

  await db.insert(resumeAnalysesTable).values(row);

  return res.json({
    id,
    mode,
    score: {
      clarity: row.scoreClarity,
      impact: row.scoreImpact,
      specificity: row.scoreSpecificity,
      formatting: row.scoreFormatting,
      targeting: row.scoreTargeting,
      total,
    },
    shareableLine: row.shareableLine,
    roasts: row.roasts,
    sectionFeedback: row.sectionFeedback,
    bulletRewrites: row.bulletRewrites,
    missingSections: row.missingSections,
    atsKeywords: row.atsKeywords,
    targetRole: row.targetRole,
    createdAt: new Date().toISOString(),
    saved: false,
  });
});

router.get("/resumes", requireAuth, async (req, res) => {
  const { userId } = (req as any).auth;
  const rows = await db
    .select()
    .from(resumeAnalysesTable)
    .where(and(eq(resumeAnalysesTable.userId, userId), eq(resumeAnalysesTable.saved, true)))
    .orderBy(desc(resumeAnalysesTable.createdAt));

  return res.json(
    rows.map((r) => ({
      id: r.id,
      mode: r.mode,
      score: {
        clarity: r.scoreClarity,
        impact: r.scoreImpact,
        specificity: r.scoreSpecificity,
        formatting: r.scoreFormatting,
        targeting: r.scoreTargeting,
        total: r.scoreTotal,
      },
      shareableLine: r.shareableLine,
      targetRole: r.targetRole,
      createdAt: r.createdAt.toISOString(),
    }))
  );
});

router.get("/resumes/stats", requireAuth, async (req, res) => {
  const { userId } = (req as any).auth;
  const rows = await db
    .select()
    .from(resumeAnalysesTable)
    .where(and(eq(resumeAnalysesTable.userId, userId), eq(resumeAnalysesTable.saved, true)));

  if (rows.length === 0) {
    return res.json({
      totalAnalyses: 0,
      averageScore: 0,
      highestScore: 0,
    });
  }

  const totals = rows.map((r) => r.scoreTotal);
  const averageScore = totals.reduce((a, b) => a + b, 0) / totals.length;
  const highestScore = Math.max(...totals);
  const mostRecentMode = rows[0]?.mode;

  return res.json({
    totalAnalyses: rows.length,
    averageScore: Math.round(averageScore * 10) / 10,
    highestScore,
    mostRecentMode,
  });
});

router.get("/resumes/:id", async (req, res) => {
  const { id } = req.params;
  const rows = await db
    .select()
    .from(resumeAnalysesTable)
    .where(eq(resumeAnalysesTable.id, id));

  if (rows.length === 0) {
    return res.status(404).json({ error: "Not found" });
  }

  const r = rows[0]!;
  return res.json({
    id: r.id,
    mode: r.mode,
    score: {
      clarity: r.scoreClarity,
      impact: r.scoreImpact,
      specificity: r.scoreSpecificity,
      formatting: r.scoreFormatting,
      targeting: r.scoreTargeting,
      total: r.scoreTotal,
    },
    shareableLine: r.shareableLine,
    roasts: r.roasts,
    sectionFeedback: r.sectionFeedback,
    bulletRewrites: r.bulletRewrites,
    missingSections: r.missingSections,
    atsKeywords: r.atsKeywords,
    targetRole: r.targetRole,
    createdAt: r.createdAt.toISOString(),
    saved: r.saved,
  });
});

router.post("/resumes/:id/save", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { userId } = (req as any).auth;

  const rows = await db
    .select()
    .from(resumeAnalysesTable)
    .where(eq(resumeAnalysesTable.id, id));

  if (rows.length === 0) {
    return res.status(404).json({ error: "Not found" });
  }

  await db
    .update(resumeAnalysesTable)
    .set({ userId, saved: true })
    .where(eq(resumeAnalysesTable.id, id));

  const r = rows[0]!;
  return res.json({
    id: r.id,
    mode: r.mode,
    score: {
      clarity: r.scoreClarity,
      impact: r.scoreImpact,
      specificity: r.scoreSpecificity,
      formatting: r.scoreFormatting,
      targeting: r.scoreTargeting,
      total: r.scoreTotal,
    },
    shareableLine: r.shareableLine,
    targetRole: r.targetRole,
    createdAt: r.createdAt.toISOString(),
  });
});

export default router;
