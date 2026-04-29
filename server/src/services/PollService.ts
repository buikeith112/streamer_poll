import { randomUUID } from "node:crypto";
import {
  type CreatePollInput,
  type PollOption,
  type PollSnapshot,
  type PollWinner,
  normalizeDuration,
  sanitizePollOptions,
  sanitizePollQuestion,
  validateCreatePollInput,
} from "../models/poll.js";
import { AppError } from "../utils/AppError.js";
import { calculateRemainingSeconds, nowMs } from "../utils/time.js";

interface InternalPollState {
  id: string;
  status: PollSnapshot["status"];
  question: string;
  options: PollOption[];
  durationSeconds: number;
  startedAtMs: number | null;
  endsAtMs: number | null;
  winner: PollWinner | null;
}

export class PollService {
  private poll: InternalPollState | null = null;
  private readonly votesByUser = new Map<string, number>();

  public createPoll(input: CreatePollInput): PollSnapshot {
    validateCreatePollInput(input);

    const question = sanitizePollQuestion(input.question);
    const sanitizedOptions = sanitizePollOptions(input.options);
    const durationSeconds = normalizeDuration(input.durationSeconds);

    this.poll = {
      id: randomUUID(),
      status: "idle",
      question,
      options: sanitizedOptions.map((label, index) => ({ id: index + 1, label })),
      durationSeconds,
      startedAtMs: null,
      endsAtMs: null,
      winner: null,
    };
    this.votesByUser.clear();

    return this.getSnapshot();
  }

  public startPoll(): PollSnapshot {
    const poll = this.ensurePoll();

    if (poll.status === "running") {
      throw new AppError("Poll is already running.");
    }

    const currentMs = nowMs();
    poll.status = "running";
    poll.startedAtMs = currentMs;
    poll.endsAtMs = currentMs + poll.durationSeconds * 1000;
    poll.winner = null;
    this.votesByUser.clear();

    return this.getSnapshot(currentMs);
  }

  public registerVote(username: string, optionId: number): PollSnapshot {
    const poll = this.ensurePoll();

    if (poll.status !== "running") {
      throw new AppError("No active running poll.");
    }

    const normalizedUser = username.trim().toLowerCase();
    if (!normalizedUser) {
      throw new AppError("Username is required for voting.");
    }

    const optionExists = poll.options.some((option) => option.id === optionId);
    if (!optionExists) {
      return this.getSnapshot();
    }

    this.votesByUser.set(normalizedUser, optionId);
    return this.getSnapshot();
  }

  public endPoll(): PollSnapshot {
    const poll = this.ensurePoll();

    if (poll.status !== "running") {
      throw new AppError("Poll must be running to end it.");
    }

    poll.status = "ended";
    poll.endsAtMs = nowMs();
    poll.winner = this.computeWinner();

    return this.getSnapshot();
  }

  public resetPoll(): void {
    this.poll = null;
    this.votesByUser.clear();
  }

  public computeWinner(): PollWinner | null {
    const poll = this.ensurePoll();
    const voteCounts = this.buildVoteCounts();
    const highestVoteCount = Math.max(...voteCounts, 0);

    if (highestVoteCount <= 0) {
      return null;
    }

    const winningIndexes = voteCounts
      .map((count, index) => ({ count, index }))
      .filter((entry) => entry.count === highestVoteCount);

    const firstWinner = winningIndexes[0];
    if (!firstWinner) {
      return null;
    }

    const winnerOption = poll.options[firstWinner.index];
    if (!winnerOption) {
      return null;
    }

    return {
      optionId: winnerOption.id,
      label: winnerOption.label,
      votes: highestVoteCount,
      tied: winningIndexes.length > 1,
    };
  }

  public getSnapshot(currentMs = nowMs()): PollSnapshot {
    const poll = this.ensurePoll();
    const voteCounts = this.buildVoteCounts();
    const totalVotes = voteCounts.reduce((sum, count) => sum + count, 0);
    const percentages = voteCounts.map((count) =>
      totalVotes === 0 ? 0 : Math.round((count / totalVotes) * 100),
    );

    return {
      id: poll.id,
      status: poll.status,
      question: poll.question,
      options: [...poll.options],
      durationSeconds: poll.durationSeconds,
      startedAtMs: poll.startedAtMs,
      endsAtMs: poll.endsAtMs,
      remainingSeconds:
        poll.status === "running" ? calculateRemainingSeconds(poll.endsAtMs, currentMs) : 0,
      voteCounts,
      totalVotes,
      percentages,
      winner: poll.winner,
    };
  }

  public hasPoll(): boolean {
    return this.poll !== null;
  }

  private ensurePoll(): InternalPollState {
    if (!this.poll) {
      throw new AppError("No poll has been created yet.", 404);
    }

    return this.poll;
  }

  private buildVoteCounts(): number[] {
    const poll = this.ensurePoll();
    const counts = poll.options.map(() => 0);

    for (const optionId of this.votesByUser.values()) {
      const index = optionId - 1;
      if (index >= 0 && index < counts.length) {
        const existingCount = counts[index];
        if (existingCount !== undefined) {
          counts[index] = existingCount + 1;
        }
      }
    }

    return counts;
  }
}
