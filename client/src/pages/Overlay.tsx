import { useEffect, useState } from "react";
import { PollCard } from "../components/PollCard";
import { usePollSocket } from "../hooks/usePollSocket";
import { pollApi } from "../services/api";
import type { PollSnapshot } from "../types/poll";

export function Overlay() {
  const [poll, setPoll] = useState<PollSnapshot | null>(null);

  useEffect(() => {
    pollApi.getCurrentPoll().then(setPoll).catch(() => undefined);
  }, []);

  usePollSocket({
    onPollStart: setPoll,
    onPollUpdate: (nextPoll) => setPoll(nextPoll),
    onVoteUpdate: setPoll,
    onPollEnd: setPoll,
  });

  return (
    <div className="min-h-screen w-full bg-transparent p-6 text-white">
      <div className="mx-auto max-w-3xl">
        {poll ? (
          <PollCard poll={poll} compact />
        ) : (
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-center text-slate-300">
            No active poll
          </div>
        )}
      </div>
    </div>
  );
}
