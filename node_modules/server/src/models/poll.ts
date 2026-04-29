export const MIN_POLL_OPTIONS = 2;
export const MAX_POLL_OPTIONS = 4;
export const DEFAULT_POLL_DURATION_SECONDS = 8;

export type PollStatus = "idle" | "running" | "ended";

export interface CreatePollInput {
  question: string;
  options: string[];
  durationSeconds?: number;
}

export interface PollOption {
  id: number;
  label: string;
}

export interface PollWinner {
  optionId: number;
  label: string;
  votes: number;
  tied: boolean;
}

export interface PollSnapshot {
  id: string;
  status: PollStatus;
  question: string;
  options: PollOption[];
  durationSeconds: number;
  startedAtMs: number | null;
  endsAtMs: number | null;
  remainingSeconds: number;
  voteCounts: number[];
  totalVotes: number;
  percentages: number[];
  winner: PollWinner | null;
}

export function sanitizePollQuestion(value: string): string {
  return value.trim();
}

export function sanitizePollOptions(options: string[]): string[] {
  return options.map((item) => item.trim()).filter(Boolean);
}

export function normalizeDuration(durationSeconds?: number): number {
  if (durationSeconds === undefined) {
    return DEFAULT_POLL_DURATION_SECONDS;
  }

  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new Error("Poll duration must be a positive number.");
  }

  return Math.floor(durationSeconds);
}

export function validateCreatePollInput(input: CreatePollInput): void {
  const question = sanitizePollQuestion(input.question);
  const options = sanitizePollOptions(input.options);

  if (!question) {
    throw new Error("Poll question is required.");
  }

  if (options.length < MIN_POLL_OPTIONS || options.length > MAX_POLL_OPTIONS) {
    throw new Error(
      `Poll options must be between ${MIN_POLL_OPTIONS} and ${MAX_POLL_OPTIONS}.`,
    );
  }

  normalizeDuration(input.durationSeconds);
}
