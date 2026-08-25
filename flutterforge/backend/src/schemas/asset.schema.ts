import { z } from "zod";

export const exportProjectSchema = z.object({
  includeBuildArtifacts: z.boolean().optional().default(false),
});

export type ExportProjectInput = z.infer<
  typeof exportProjectSchema
>;
