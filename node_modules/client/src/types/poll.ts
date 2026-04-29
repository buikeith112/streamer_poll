export type PollStatus = "idle" | "running" | "ended";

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

export interface CreatePollPayload {
  question: string;
  options: string[];
  durationSeconds?: number;
}
