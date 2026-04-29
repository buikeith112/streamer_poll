import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { PollCard } from "../components/PollCard";
import { usePollSocket } from "../hooks/usePollSocket";
import { pollApi } from "../services/api";
export function Overlay() {
    const [poll, setPoll] = useState(null);
    useEffect(() => {
        pollApi.getCurrentPoll().then(setPoll).catch(() => undefined);
    }, []);
    usePollSocket({
        onPollStart: setPoll,
        onPollUpdate: (nextPoll) => setPoll(nextPoll),
        onVoteUpdate: setPoll,
        onPollEnd: setPoll,
    });
    return (_jsx("div", { className: "min-h-screen w-full bg-transparent p-6 text-white", children: _jsx("div", { className: "mx-auto max-w-3xl", children: poll ? (_jsx(PollCard, { poll: poll, compact: true })) : (_jsx("div", { className: "rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-center text-slate-300", children: "No active poll" })) }) }));
}
