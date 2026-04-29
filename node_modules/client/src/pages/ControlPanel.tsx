import { useEffect, useState } from "react";
import { PollCard } from "../components/PollCard";
import { usePollSocket } from "../hooks/usePollSocket";
import { pollApi } from "../services/api";
import type { PollSnapshot } from "../types/poll";

const DEFAULT_OPTIONS = ["Level Up", "Roll Down", "Econ"];

export function ControlPanel() {
  const [poll, setPoll] = useState<PollSnapshot | null>(null);
  const [question, setQuestion] = useState("What should I do this turn?");
  const [options, setOptions] = useState<string[]>(DEFAULT_OPTIONS);
  const [durationSeconds, setDurationSeconds] = useState(8);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    pollApi.getCurrentPoll().then(setPoll).catch(() => undefined);
  }, []);

  usePollSocket({
    onPollStart: setPoll,
    onPollUpdate: (nextPoll) => setPoll(nextPoll),
    onVoteUpdate: setPoll,
    onPollEnd: setPoll,
  });

  const updateOption = (index: number, value: string) => {
    setOptions((prev) => prev.map((option, idx) => (idx === index ? value : option)));
  };

  const createPoll = async () => {
    try {
      setError(null);
      const created = await pollApi.createPoll({
        question,
        options,
        durationSeconds,
      });
      setPoll(created);
    } catch (requestError) {
      setError((requestError as Error).message);
    }
  };

  const startPoll = async () => {
    const updated = await pollApi.startPoll();
    setPoll(updated);
  };

  const endPoll = async () => {
    const updated = await pollApi.endPoll();
    setPoll(updated);
  };

  const resetPoll = async () => {
    await pollApi.resetPoll();
    setPoll(null);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Streamer Control Panel</h1>
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4">
        <div className="space-y-2">
          <label className="text-sm text-slate-300">Question</label>
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-700 focus:ring-violet-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm text-slate-300">Options (2-4)</label>
          {options.map((option, index) => (
            <input
              key={index}
              value={option}
              onChange={(event) => updateOption(index, event.target.value)}
              className="w-full rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-700 focus:ring-violet-500"
            />
          ))}
        </div>

        <div className="space-y-2">
          <label className="text-sm text-slate-300">Duration (seconds)</label>
          <input
            type="number"
            min={1}
            value={durationSeconds}
            onChange={(event) => setDurationSeconds(Number.parseInt(event.target.value, 10) || 8)}
            className="w-40 rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-700 focus:ring-violet-500"
          />
        </div>

        {error && <div className="rounded bg-rose-950 px-3 py-2 text-sm text-rose-300">{error}</div>}

        <div className="flex flex-wrap gap-2">
          <button onClick={createPoll} className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium">
            Create Poll
          </button>
          <button onClick={startPoll} className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium">
            Start Poll
          </button>
          <button onClick={endPoll} className="rounded bg-amber-600 px-4 py-2 text-sm font-medium">
            End Poll
          </button>
          <button onClick={resetPoll} className="rounded bg-slate-700 px-4 py-2 text-sm font-medium">
            Reset Poll
          </button>
        </div>
      </div>

      {poll && <PollCard poll={poll} />}
    </div>
  );
}
