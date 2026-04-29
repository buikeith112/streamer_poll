import { useEffect } from "react";
import { getSocket } from "../services/socket";
import type { PollSnapshot } from "../types/poll";

export interface PollSocketHandlers {
  onPollStart?: (poll: PollSnapshot) => void;
  onPollUpdate?: (poll: PollSnapshot | null) => void;
  onVoteUpdate?: (poll: PollSnapshot) => void;
  onPollEnd?: (poll: PollSnapshot) => void;
}

export function usePollSocket(handlers: PollSocketHandlers): void {
  useEffect(() => {
    const socket = getSocket();
    const start = (poll: PollSnapshot) => handlers.onPollStart?.(poll);
    const update = (poll: PollSnapshot | null) => handlers.onPollUpdate?.(poll);
    const vote = (poll: PollSnapshot) => handlers.onVoteUpdate?.(poll);
    const end = (poll: PollSnapshot) => handlers.onPollEnd?.(poll);

    socket.on("poll:start", start);
    socket.on("poll:update", update);
    socket.on("vote:update", vote);
    socket.on("poll:end", end);

    return () => {
      socket.off("poll:start", start);
      socket.off("poll:update", update);
      socket.off("vote:update", vote);
      socket.off("poll:end", end);
    };
  }, [handlers]);
}
