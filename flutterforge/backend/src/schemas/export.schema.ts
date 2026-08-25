import { z } from "zod";

export const exportProjectSchema = z.object({
  projectId: z.string().uuid(),
});

export const exportResponseSchema = z.object({
  projectId: z.string().uuid(),
  filename: z.string().min(1),
  size: z.number().int().nonnegative(),
  downloadUrl: z.string().min(1),
});

export type ExportResponse = z.infer<
  typeof exportResponseSchema
>;
