export const SocketEvent = {
  PollStart: "poll:start",
  PollUpdate: "poll:update",
  VoteUpdate: "vote:update",
  PollEnd: "poll:end",
} as const;

export type SocketEventName = (typeof SocketEvent)[keyof typeof SocketEvent];
