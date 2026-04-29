import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function VoteBar({ label, votes, percentage }) {
    return (_jsxs("div", { className: "space-y-1", children: [_jsxs("div", { className: "flex items-center justify-between text-sm", children: [_jsx("span", { children: label }), _jsxs("span", { className: "text-slate-300", children: [votes, " votes (", percentage, "%)"] })] }), _jsx("div", { className: "h-3 w-full rounded bg-slate-800", children: _jsx("div", { className: "h-3 rounded bg-violet-500 transition-all duration-300 ease-out", style: { width: `${percentage}%` } }) })] }));
}
