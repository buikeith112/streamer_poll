import { describe, expect, it } from "vitest";
import { PollService } from "../src/services/PollService.js";
describe("PollService", () => {
    it("creates a poll with default duration", () => {
        const service = new PollService();
        const snapshot = service.createPoll({
            question: "What should I do this turn?",
            options: ["Level Up", "Roll Down", "Econ"],
        });
        expect(snapshot.status).toBe("idle");
        expect(snapshot.durationSeconds).toBe(8);
        expect(snapshot.options).toHaveLength(3);
    });
    it("starts a poll and allows vote overwrite per user", () => {
        const service = new PollService();
        service.createPoll({
            question: "What should I do this turn?",
            options: ["Level Up", "Roll Down", "Econ"],
        });
        service.startPoll();
        service.registerVote("viewer1", 1);
        const updated = service.registerVote("viewer1", 2);
        expect(updated.voteCounts).toEqual([0, 1, 0]);
        expect(updated.totalVotes).toBe(1);
    });
    it("ignores invalid option votes", () => {
        const service = new PollService();
        service.createPoll({
            question: "Pick one",
            options: ["A", "B"],
        });
        service.startPoll();
        const updated = service.registerVote("viewer1", 999);
        expect(updated.totalVotes).toBe(0);
        expect(updated.voteCounts).toEqual([0, 0]);
    });
    it("computes winner when poll ends", () => {
        const service = new PollService();
        service.createPoll({
            question: "Pick one",
            options: ["A", "B"],
        });
        service.startPoll();
        service.registerVote("v1", 1);
        service.registerVote("v2", 1);
        service.registerVote("v3", 2);
        const ended = service.endPoll();
        expect(ended.status).toBe("ended");
        expect(ended.winner?.optionId).toBe(1);
        expect(ended.winner?.votes).toBe(2);
        expect(ended.winner?.tied).toBe(false);
    });
});
