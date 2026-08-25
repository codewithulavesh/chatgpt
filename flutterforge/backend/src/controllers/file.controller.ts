import { Request, Response, NextFunction } from "express";
import { fileService } from "../services/files/file.service";
import { patchService } from "../services/files/patch.service";
import { searchService } from "../services/files/search.service";
import { treeService } from "../services/files/tree.service";

function projectRoot(req: Request): string {
  const root = req.app.locals.projectRootResolver?.(req.params.projectId);
  if (!root) throw new Error("Project root resolver is not configured");
  return root;
}

export const fileController = {
  async read(req: Request, res: Response, next: NextFunction) {
    try {
      const content = await fileService.read(projectRoot(req), req.params.path);
      res.json({ path: req.params.path, content });
    } catch (e) { next(e); }
  },

  async write(req: Request, res: Response, next: NextFunction) {
    try {
      await fileService.write(projectRoot(req), req.body.path, req.body.content);
      res.status(201).json({ success: true, path: req.body.path });
    } catch (e) { next(e); }
  },

  async patch(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await patchService.replace(
        projectRoot(req),
        req.body.path,
        req.body.oldContent,
        req.body.newContent,
        req.body.expectedOccurrences,
      );
      res.json(result);
    } catch (e) { next(e); }
  },

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await searchService.search(
        projectRoot(req),
        req.body.query,
        req.body.path ?? ".",
        req.body.extensions,
        req.body.maxResults,
      );
      res.json({ results: result });
    } catch (e) { next(e); }
  },

  async tree(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await treeService.getTree(
        projectRoot(req),
        req.body.path ?? ".",
        req.body.maxDepth,
      );
      res.json(result);
    } catch (e) { next(e); }
  },
};
