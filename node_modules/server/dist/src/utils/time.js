export function nowMs() {
    return Date.now();
}
export function calculateRemainingSeconds(endsAtMs, currentMs) {
    if (endsAtMs === null) {
        return 0;
    }
    return Math.max(0, Math.ceil((endsAtMs - currentMs) / 1000));
}
