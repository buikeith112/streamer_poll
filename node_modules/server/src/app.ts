import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { createPollRouter } from "./routes/pollRoutes.js";
import { PollService } from "./services/PollService.js";
import { PollSocketGateway } from "./sockets/PollSocketGateway.js";
import { AppError } from "./utils/AppError.js";

export function createApp(
  pollService: PollService = new PollService(),
  pollGateway?: PollSocketGateway,
) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use(
    "/api/poll",
    createPollRouter(pollService, {
      onPollStart: (snapshot) => pollGateway?.emitPollStart(snapshot),
      onPollUpdate: (snapshot) => pollGateway?.emitPollUpdate(snapshot),
      onVoteUpdate: (snapshot) => pollGateway?.emitVoteUpdate(snapshot),
      onPollEnd: (snapshot) => pollGateway?.emitPollEnd(snapshot),
      onPollReset: () => pollGateway?.emitPollReset(),
    }),
  );

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    if (error instanceof Error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(500).json({ error: "Unknown server error." });
  });

  return app;
}
