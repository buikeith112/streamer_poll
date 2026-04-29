import { Server as SocketServer } from "socket.io";
import type { PollSnapshot } from "../models/poll.js";
import { PollService } from "../services/PollService.js";
import { SocketEvent } from "./events.js";

export class PollSocketGateway {
  private ticker: NodeJS.Timeout | null = null;

  public constructor(
    private readonly io: SocketServer,
    private readonly pollService: PollService,
  ) {}

  public startTicker(): void {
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

  public stopTicker(): void {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
  }

  public emitPollStart(snapshot: PollSnapshot): void {
    this.io.emit(SocketEvent.PollStart, snapshot);
    this.io.emit(SocketEvent.PollUpdate, snapshot);
  }

  public emitPollUpdate(snapshot: PollSnapshot): void {
    this.io.emit(SocketEvent.PollUpdate, snapshot);
  }

  public emitVoteUpdate(snapshot: PollSnapshot): void {
    this.io.emit(SocketEvent.VoteUpdate, snapshot);
    this.io.emit(SocketEvent.PollUpdate, snapshot);
  }

  public emitPollEnd(snapshot: PollSnapshot): void {
    this.io.emit(SocketEvent.PollEnd, snapshot);
    this.io.emit(SocketEvent.PollUpdate, snapshot);
  }

  public emitPollReset(): void {
    this.io.emit(SocketEvent.PollUpdate, null);
  }
}
