import { SocketEvent } from "./events.js";
export class PollSocketGateway {
    io;
    pollService;
    ticker = null;
    constructor(io, pollService) {
        this.io = io;
        this.pollService = pollService;
    }
    startTicker() {
        if (this.ticker) {
            return;
        }
        this.ticker = setInterval(() => {
            if (!this.pollService.hasPoll()) {
                return;
            }
            const snapshot = this.pollService.getSnapshot();
            if (snapshot.status === "running" && snapshot.remainingSeconds <= 0) {
                const ended = this.pollService.endPoll();
                this.io.emit(SocketEvent.PollEnd, ended);
                this.io.emit(SocketEvent.PollUpdate, ended);
                return;
            }
            if (snapshot.status === "running") {
                this.io.emit(SocketEvent.PollUpdate, snapshot);
            }
        }, 1000);
    }
    stopTicker() {
        if (this.ticker) {
            clearInterval(this.ticker);
            this.ticker = null;
        }
    }
    emitPollStart(snapshot) {
        this.io.emit(SocketEvent.PollStart, snapshot);
        this.io.emit(SocketEvent.PollUpdate, snapshot);
    }
    emitPollUpdate(snapshot) {
        this.io.emit(SocketEvent.PollUpdate, snapshot);
    }
    emitVoteUpdate(snapshot) {
        this.io.emit(SocketEvent.VoteUpdate, snapshot);
        this.io.emit(SocketEvent.PollUpdate, snapshot);
    }
    emitPollEnd(snapshot) {
        this.io.emit(SocketEvent.PollEnd, snapshot);
        this.io.emit(SocketEvent.PollUpdate, snapshot);
    }
    emitPollReset() {
        this.io.emit(SocketEvent.PollUpdate, null);
    }
}
