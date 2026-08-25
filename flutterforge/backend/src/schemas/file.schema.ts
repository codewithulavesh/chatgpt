import { z } from "zod";

export const filePathSchema = z.object({
  path: z.string().min(1).max(1024),
});

export const readFileSchema = filePathSchema;

export const writeFileSchema = z.object({
  path: z.string().min(1).max(1024),
  content: z.string().max(5_000_000),
});

export const editFileSchema = z.object({
  path: z.string().min(1).max(1024),
  oldContent: z.string().min(1).max(5_000_000),
  newContent: z.string().max(5_000_000),
  expectedOccurrences: z.number().int().positive().max(100).default(1),
});

export const searchFilesSchema = z.object({
  query: z.string().min(1).max(500),
  path: z.string().max(1024).optional(),
  extensions: z.array(z.string().regex(/^\.[A-Za-z0-9_-]+$/)).max(50).optional(),
  maxResults: z.number().int().positive().max(1000).default(100),
});

export const treeSchema = z.object({
  path: z.string().max(1024).optional(),
  maxDepth: z.number().int().min(0).max(30).default(10),
});

export const deleteFileSchema = filePathSchema;
export const createDirectorySchema = filePathSchema;

export type WriteFileInput = z.infer<typeof writeFileSchema>;
export type EditFileInput = z.infer<typeof editFileSchema>;
export type SearchFilesInput = z.infer<typeof searchFilesSchema>;
