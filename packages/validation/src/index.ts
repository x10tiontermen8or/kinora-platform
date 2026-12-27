import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(24, "Username must be at most 24 characters")
  .regex(/^[a-z0-9_]+$/, "Only lowercase letters, numbers, and underscores");

export const profileUpdateSchema = z.object({
  username: usernameSchema,
  fullName: z.string().min(2).max(60),
  bio: z.string().max(280).optional().default(""),
  location: z.string().max(80).optional().default(""),
  mode: z.enum(["REMOTE", "LOCAL", "HYBRID"]).default("REMOTE"),
  goals: z.array(z.string().min(2).max(40)).max(6).default([]),
});

export const userSkillSchema = z.object({
  skillId: z.string().uuid().or(z.string().min(1)),
  direction: z.enum(["OFFER", "NEED"]),
  proficiency: z.number().int().min(1).max(5),
  experienceDescription: z.string().max(240).optional(),
  evidenceUrl: z.string().url().optional().or(z.literal("")),
});

export const exchangeStatusSchema = z.enum([
  "PENDING",
  "ACCEPTED",
  "ACTIVE",
  "PARTIAL",
  "SUBMITTED",
  "COMPLETED",
  "DECLINED",
  "DISPUTED",
  "CANCELLED",
  "EXPIRED",
  "NO_SHOW",
]);

export const exchangeRequestSchema = z.object({
  receiverId: z.string().min(1),
  exchangeType: z.enum(["DIRECT", "CREDIT", "CIRCULAR", "MISSION"]),
  description: z.string().min(10, "Add a short note on what you want to exchange").max(500),
  creditAmount: z.number().int().positive().max(1000).optional(),
  proposedSchedule: z.string().max(120).optional(),
});

export const missionCreateSchema = z.object({
  title: z.string().min(4).max(80),
  problemStatement: z.string().min(12).max(500),
  outcome: z.string().min(8).max(240),
  requiredSkills: z.array(z.string().min(1)).min(1).max(8),
  maxMembers: z.number().int().min(2).max(12),
  deadline: z.string().min(1),
  visibility: z.enum(["PUBLIC", "INVITE_ONLY"]).default("PUBLIC"),
});

export const reviewCreateSchema = z.object({
  exchangeId: z.string().min(1),
  revieweeId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  communication: z.number().int().min(1).max(5),
  reliability: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ExchangeRequestInput = z.infer<typeof exchangeRequestSchema>;
export type MissionCreateInput = z.infer<typeof missionCreateSchema>;
export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>;
