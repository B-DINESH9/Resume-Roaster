import { pgTable, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const resumeAnalysesTable = pgTable("resume_analyses", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  mode: text("mode").notNull(),
  resumeText: text("resume_text").notNull(),
  targetRole: text("target_role"),
  scoreClarity: integer("score_clarity").notNull(),
  scoreImpact: integer("score_impact").notNull(),
  scoreSpecificity: integer("score_specificity").notNull(),
  scoreFormatting: integer("score_formatting").notNull(),
  scoreTargeting: integer("score_targeting").notNull(),
  scoreTotal: integer("score_total").notNull(),
  shareableLine: text("shareable_line").notNull(),
  roasts: jsonb("roasts"),
  sectionFeedback: jsonb("section_feedback"),
  bulletRewrites: jsonb("bullet_rewrites"),
  missingSections: jsonb("missing_sections"),
  atsKeywords: jsonb("ats_keywords"),
  saved: boolean("saved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertResumeAnalysisSchema = createInsertSchema(resumeAnalysesTable).omit({
  createdAt: true,
});

export type InsertResumeAnalysis = z.infer<typeof insertResumeAnalysisSchema>;
export type ResumeAnalysis = typeof resumeAnalysesTable.$inferSelect;
