import { Router } from "express";
import { AppError } from "../utils/AppError.js";
function parseVotePayload(body) {
    if (typeof body !== "object" || body === null) {
        throw new AppError("Invalid vote payload.");
    }
    const { username, optionId } = body;
    if (typeof username !== "string") {
        throw new AppError("Vote payload must include username.");
    }
    if (typeof optionId !== "number") {
        throw new AppError("Vote payload must include numeric optionId.");
    }
    return { username, optionId };
}
export function createPollRouter(pollService, callbacks = {}) {
    const router = Router();
    router.get("/", (_req, res, next) => {
        try {
            if (!pollService.hasPoll()) {
                return res.status(404).json({ error: "No poll available." });
            }
            return res.json({ poll: pollService.getSnapshot() });
        }
        catch (error) {
            return next(error);
        }
    });
    router.post("/create", (req, res, next) => {
        try {
            const payload = req.body;
            const poll = pollService.createPoll(payload);
            callbacks.onPollUpdate?.(poll);
            return res.status(201).json({ poll });
        }
        catch (error) {
            return next(error);
        }
    });
    router.post("/start", (_req, res, next) => {
        try {
            const poll = pollService.startPoll();
            callbacks.onPollStart?.(poll);
            return res.json({ poll });
        }
        catch (error) {
            return next(error);
        }
    });
    router.post("/vote", (req, res, next) => {
        try {
            const { username, optionId } = parseVotePayload(req.body);
            const poll = pollService.registerVote(username, optionId);
            callbacks.onVoteUpdate?.(poll);
            return res.json({ poll });
        }
        catch (error) {
            return next(error);
        }
    });
    router.post("/end", (_req, res, next) => {
        try {
            const poll = pollService.endPoll();
            callbacks.onPollEnd?.(poll);
            return res.json({ poll });
        }
        catch (error) {
            return next(error);
        }
    });
    router.post("/reset", (_req, res, next) => {
        try {
            pollService.resetPoll();
            callbacks.onPollReset?.();
            return res.status(204).send();
        }
        catch (error) {
            return next(error);
        }
    });
    return router;
}
