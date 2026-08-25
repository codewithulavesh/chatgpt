import { z } from "zod";

export const flutterProjectParamSchema = z.object({
  projectId: z.string().uuid(),
});

export const flutterCreateSchema = z.object({
  projectId: z.string().uuid(),
  projectName: z.string().trim().min(1).max(100),
  organization: z
    .string()
    .trim()
    .regex(/^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)+$/)
    .optional(),
  platforms: z
    .array(z.enum(["android", "ios", "web", "windows", "macos", "linux"]))
    .min(1)
    .max(6)
    .optional(),
});

export const flutterCommandSchema = z.object({
  projectId: z.string().uuid(),
  target: z.string().trim().max(200).optional(),
  mode: z.enum(["debug", "profile", "release"]).optional(),
  args: z.array(z.string().max(500)).max(50).optional(),
});

export type FlutterCreateInput = z.infer<typeof flutterCreateSchema>;
export type FlutterCommandInput = z.infer<typeof flutterCommandSchema>;
