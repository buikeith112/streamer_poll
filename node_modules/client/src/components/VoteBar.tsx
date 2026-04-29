interface VoteBarProps {
  label: string;
  votes: number;
  percentage: number;
}

export function VoteBar({ label, votes, percentage }: VoteBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="text-slate-300">
          {votes} votes ({percentage}%)
        </span>
      </div>
      <div className="h-3 w-full rounded bg-slate-800">
        <div
          className="h-3 rounded bg-violet-500 transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
