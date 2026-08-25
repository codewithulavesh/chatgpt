import { z } from "zod";

export const previewProjectParamSchema = z.object({
  projectId: z.string().uuid(),
});

export const previewSessionParamSchema = z.object({
  sessionId: z.string().uuid(),
});

export const previewStartSchema = z.object({
  projectId: z.string().uuid(),
  mode: z.enum(["web", "debug"]).default("web"),
  port: z.number().int().min(1024).max(65535).optional(),
});

export const previewStopSchema = z.object({
  sessionId: z.string().uuid(),
});

export type PreviewStartInput = z.infer<typeof previewStartSchema>;
export type PreviewStopInput = z.infer<typeof previewStopSchema>;
