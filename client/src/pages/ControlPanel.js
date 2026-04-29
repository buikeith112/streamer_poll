import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { PollCard } from "../components/PollCard";
import { usePollSocket } from "../hooks/usePollSocket";
import { pollApi } from "../services/api";
const DEFAULT_OPTIONS = ["Level Up", "Roll Down", "Econ"];
export function ControlPanel() {
    const [poll, setPoll] = useState(null);
    const [question, setQuestion] = useState("What should I do this turn?");
    const [options, setOptions] = useState(DEFAULT_OPTIONS);
    const [durationSeconds, setDurationSeconds] = useState(8);
    const [error, setError] = useState(null);
    useEffect(() => {
        pollApi.getCurrentPoll().then(setPoll).catch(() => undefined);
    }, []);
    usePollSocket({
        onPollStart: setPoll,
        onPollUpdate: (nextPoll) => setPoll(nextPoll),
        onVoteUpdate: setPoll,
        onPollEnd: setPoll,
    });
    const updateOption = (index, value) => {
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
        }
        catch (requestError) {
            setError(requestError.message);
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
    return (_jsxs("div", { className: "mx-auto max-w-3xl space-y-6 p-6", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Streamer Control Panel" }), _jsxs("div", { className: "rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-slate-300", children: "Question" }), _jsx("input", { value: question, onChange: (event) => setQuestion(event.target.value), className: "w-full rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-700 focus:ring-violet-500" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-slate-300", children: "Options (2-4)" }), options.map((option, index) => (_jsx("input", { value: option, onChange: (event) => updateOption(index, event.target.value), className: "w-full rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-700 focus:ring-violet-500" }, index)))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-slate-300", children: "Duration (seconds)" }), _jsx("input", { type: "number", min: 1, value: durationSeconds, onChange: (event) => setDurationSeconds(Number.parseInt(event.target.value, 10) || 8), className: "w-40 rounded bg-slate-800 px-3 py-2 outline-none ring-1 ring-slate-700 focus:ring-violet-500" })] }), error && _jsx("div", { className: "rounded bg-rose-950 px-3 py-2 text-sm text-rose-300", children: error }), _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx("button", { onClick: createPoll, className: "rounded bg-indigo-600 px-4 py-2 text-sm font-medium", children: "Create Poll" }), _jsx("button", { onClick: startPoll, className: "rounded bg-emerald-600 px-4 py-2 text-sm font-medium", children: "Start Poll" }), _jsx("button", { onClick: endPoll, className: "rounded bg-amber-600 px-4 py-2 text-sm font-medium", children: "End Poll" }), _jsx("button", { onClick: resetPoll, className: "rounded bg-slate-700 px-4 py-2 text-sm font-medium", children: "Reset Poll" })] })] }), poll && _jsx(PollCard, { poll: poll })] }));
}
