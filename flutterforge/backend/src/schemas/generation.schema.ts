import { z } from "zod";

export const generationIdParamSchema = z.object({
  generationId: z.string().uuid(),
});

export const projectIdParamSchema = z.object({
  projectId: z.string().uuid(),
});

export const generationCreateSchema = z.object({
  projectId: z.string().uuid(),
  conversationId: z.string().uuid().optional(),
  prompt: z.string().trim().min(1).max(20000),
  model: z.string().trim().min(1).max(200).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const generationFollowupSchema = z.object({
  generationId: z.string().uuid(),
  message: z.string().trim().min(1).max(20000),
});

export const generationCancelSchema = z.object({
  generationId: z.string().uuid(),
});

export type GenerationCreateInput = z.infer<typeof generationCreateSchema>;
export type GenerationFollowupInput = z.infer<typeof generationFollowupSchema>;
export type GenerationCancelInput = z.infer<typeof generationCancelSchema>;
