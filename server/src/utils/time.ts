export function nowMs(): number {
  return Date.now();
}

export function calculateRemainingSeconds(endsAtMs: number | null, currentMs: number): number {
  if (endsAtMs === null) {
    return 0;
  }

  return Math.max(0, Math.ceil((endsAtMs - currentMs) / 1000));
}
