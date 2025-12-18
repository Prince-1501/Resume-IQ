import { z } from "zod";

export const jobRoles = [
  "Backend Developer",
  "Frontend Developer",
  "Full Stack Developer",
  "HR / Human Resources",
  "Data Scientist",
  "Product Manager",
  "Other"
] as const;

export type JobRole = typeof jobRoles[number];

export const analyzeResumeRequestSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  jobRole: z.string().optional(),
  customRole: z.string().optional(),
});

export type AnalyzeResumeRequest = z.infer<typeof analyzeResumeRequestSchema>;

export interface ResumeAnalysisResult {
  score: number;
  strengths: string[];
  missingSkills: string[];
  suggestions: string[];
  atsFeedback: string[];
  overallSummary: string;
}

export interface AnalysisResponse {
  success: boolean;
  analysis?: ResumeAnalysisResult;
  emailSent?: boolean;
  error?: string;
}

export const users = {} as any;
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
