import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";

import { requestIdMiddleware } from "./middleware/requestId";
import { rateLimitMiddleware } from "./middleware/rateLimit";
import { errorHandler } from "./middleware/errorHandler";
import { requestTimeoutMiddleware } from "./middleware/requestTimeout";
import { securityHeadersMiddleware } from "./middleware/securityHeaders";
import { metricsMiddleware } from "./utils/metrics";

import { authMiddleware, requireAuth } from "./middleware/expressAuth";

import { createProjectRoutes } from "./routes/project.routes";
import fileRoutes from "./routes/file.routes";
import { createFlutterRoutes } from "./routes/flutter.routes";
import { createGenerationRoutes } from "./routes/generation.routes";
import { createFollowupRoutes } from "./routes/followup.routes";
import { createPreviewRoutes } from "./routes/preview.routes";
import { createVersionRoutes } from "./routes/version.routes";
import { createAssetRoutes } from "./routes/asset.routes";
import exportRoutes from "./routes/export.routes";
import errorRoutes from "./routes/error.routes";
import systemRoutes from "./routes/system.routes";

import { projectService } from "./services/project";
import { generationService } from "./services/generation";
import { flutterService as flutterSvc } from "./services/flutter/flutter.service";

import { ProjectController } from "./controllers/project.controller";
import { GenerationController } from "./controllers/generation.controller";
import { FlutterController } from "./controllers/flutter.controller";
import { FollowupController } from "./controllers/followup.controller";
import { PreviewController } from "./controllers/preview.controller";
import { VersionController } from "./controllers/version.controller";
import { AssetController } from "./controllers/asset.controller";

import {
  createProjectSchema,
  updateProjectSchema,
} from "./schemas/project.schema";
import { generationCreateSchema, generationIdParamSchema } from "./schemas/generation.schema";
import { flutterCreateSchema, flutterCommandSchema } from "./schemas/flutter.schema";

export function createApp(): express.Application {
  const app = express();

  app.disable("x-powered-by");

  app.set(
    "trust proxy",
    process.env.TRUST_PROXY === "true",
  );

  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      contentSecurityPolicy:
        process.env.NODE_ENV === "production",
    }),
  );

  app.use(securityHeadersMiddleware);
  app.use(requestIdMiddleware);
  app.use(metricsMiddleware);
  app.use(requestTimeoutMiddleware);

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN
            .split(",")
            .map((value) => value.trim())
        : [],
      credentials: true,
      methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
      ],
    }),
  );

  app.use(compression());

  app.use(
    express.json({
      limit: process.env.JSON_BODY_LIMIT || "2mb",
      strict: true,
    }),
  );

  app.use(
    express.urlencoded({
      extended: false,
      limit: process.env.FORM_BODY_LIMIT || "2mb",
    }),
  );

  app.get("/health", async (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "flutterforge-backend",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/system", systemRoutes);

  const api = express.Router();

  api.use(authMiddleware);

  // Controllers perform their own zod validation, so `validate` is a pass-through.
  const passThrough = (_req: express.Request, _res: express.Response, next: express.NextFunction) =>
    next();

  const projectController = new ProjectController(projectService);
  api.use("/projects", createProjectRoutes(projectController, requireAuth, passThrough));

  const generationController = new GenerationController(generationService);
  api.use("/generation", createGenerationRoutes(generationController, requireAuth, passThrough));

  const flutterController = new FlutterController(flutterSvc);
  api.use("/flutter", createFlutterRoutes(flutterController, requireAuth, passThrough));

  const followupController = new FollowupController({});
  api.use("/followups", createFollowupRoutes(followupController, requireAuth, passThrough));

  const previewController = new PreviewController();
  api.use("/preview", createPreviewRoutes(previewController, requireAuth, passThrough));

  const versionController = new VersionController({});
  api.use("/versions", createVersionRoutes(versionController, requireAuth, passThrough));

  const assetController = new AssetController({} as any);
  api.use("/assets", createAssetRoutes(assetController, requireAuth, passThrough));

  api.use("/files", fileRoutes);
  api.use("/export", exportRoutes);
  api.use("/errors", errorRoutes);

  app.use("/api/v1", api);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Resource not found",
      },
    });
  });

  app.use(errorHandler);

  return app;
}