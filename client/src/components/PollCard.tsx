import type { PollSnapshot } from "../types/poll";
import { VoteBar } from "./VoteBar";

interface PollCardProps {
  poll: PollSnapshot;
  compact?: boolean;
}

export function PollCard({ poll, compact = false }: PollCardProps) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{poll.question}</h2>
        <span className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-300">
          {poll.status.toUpperCase()}
        </span>
      </div>
      <div className="mb-4 text-sm text-slate-300">
        Remaining: {poll.remainingSeconds}s | Total votes: {poll.totalVotes}
      </div>
      <div className="space-y-3">
        {poll.options.map((option, index) => (
          <VoteBar
            key={option.id}
            label={`${option.id}. ${option.label}`}
            votes={poll.voteCounts[index] ?? 0}
            percentage={poll.percentages[index] ?? 0}
          />
        ))}
      </div>
      {!compact && poll.status === "ended" && poll.winner && (
        <div className="mt-4 rounded bg-emerald-950 px-3 py-2 text-sm text-emerald-300">
          Winner: {poll.winner.label}
          {poll.winner.tied ? " (tie)" : ""}
        </div>
      )}
    </div>
  );
}
