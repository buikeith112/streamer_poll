import { useEffect } from "react";
import { getSocket } from "../services/socket";
export function usePollSocket(handlers) {
    useEffect(() => {
        const socket = getSocket();
        const start = (poll) => handlers.onPollStart?.(poll);
        const update = (poll) => handlers.onPollUpdate?.(poll);
        const vote = (poll) => handlers.onVoteUpdate?.(poll);
        const end = (poll) => handlers.onPollEnd?.(poll);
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
