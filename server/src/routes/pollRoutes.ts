import { Router } from "express";
import { type CreatePollInput } from "../models/poll.js";
import { PollService } from "../services/PollService.js";
import { AppError } from "../utils/AppError.js";

interface PollRouteCallbacks {
  onPollStart?: (snapshot: ReturnType<PollService["getSnapshot"]>) => void;
  onPollUpdate?: (snapshot: ReturnType<PollService["getSnapshot"]>) => void;
  onVoteUpdate?: (snapshot: ReturnType<PollService["getSnapshot"]>) => void;
  onPollEnd?: (snapshot: ReturnType<PollService["getSnapshot"]>) => void;
  onPollReset?: () => void;
}

function parseVotePayload(body: unknown): { username: string; optionId: number } {
  if (typeof body !== "object" || body === null) {
    throw new AppError("Invalid vote payload.");
  }

  const { username, optionId } = body as { username?: unknown; optionId?: unknown };

  if (typeof username !== "string") {
    throw new AppError("Vote payload must include username.");
  }

  if (typeof optionId !== "number") {
    throw new AppError("Vote payload must include numeric optionId.");
  }

  return { username, optionId };
}

export function createPollRouter(
  pollService: PollService,
  callbacks: PollRouteCallbacks = {},
): Router {
  const router = Router();

  router.get("/", (_req, res, next) => {
    try {
      if (!pollService.hasPoll()) {
        return res.status(404).json({ error: "No poll available." });
      }

      return res.json({ poll: pollService.getSnapshot() });
    } catch (error) {
      return next(error);
    }
  });

  router.post("/create", (req, res, next) => {
    try {
      const payload = req.body as CreatePollInput;
      const poll = pollService.createPoll(payload);
      callbacks.onPollUpdate?.(poll);
      return res.status(201).json({ poll });
    } catch (error) {
      return next(error);
    }
  });

  router.post("/start", (_req, res, next) => {
    try {
      const poll = pollService.startPoll();
      callbacks.onPollStart?.(poll);
      return res.json({ poll });
    } catch (error) {
      return next(error);
    }
  });

  router.post("/vote", (req, res, next) => {
    try {
      const { username, optionId } = parseVotePayload(req.body);
      const poll = pollService.registerVote(username, optionId);
      callbacks.onVoteUpdate?.(poll);
      return res.json({ poll });
    } catch (error) {
      return next(error);
    }
  });

  router.post("/end", (_req, res, next) => {
    try {
      const poll = pollService.endPoll();
      callbacks.onPollEnd?.(poll);
      return res.json({ poll });
    } catch (error) {
      return next(error);
    }
  });

  router.post("/reset", (_req, res, next) => {
    try {
      pollService.resetPoll();
      callbacks.onPollReset?.();
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
