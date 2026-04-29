import tmi from "tmi.js";
import { PollService } from "../services/PollService.js";
import { PollSocketGateway } from "../sockets/PollSocketGateway.js";

const VOTE_COMMAND_REGEX = /^!vote\s+(\d+)$/i;

export interface TwitchBotConfig {
  enabled: boolean;
  channel: string | undefined;
  username: string | undefined;
  oauthToken: string | undefined;
}

export class TwitchBot {
  private client: tmi.Client | null = null;

  public constructor(
    private readonly config: TwitchBotConfig,
    private readonly pollService: PollService,
    private readonly pollGateway: PollSocketGateway,
  ) {}

  public async connect(): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    if (!this.config.channel || !this.config.username || !this.config.oauthToken) {
      console.warn("Twitch bot enabled, but required credentials are missing.");
      return;
    }

    this.client = new tmi.Client({
      identity: {
        username: this.config.username,
        password: this.config.oauthToken,
      },
      channels: [this.config.channel],
    });

    this.client.on("message", (_channel, tags, message, self) => {
      if (self) {
        return;
      }

      const voteMatch = message.trim().match(VOTE_COMMAND_REGEX);
      if (!voteMatch) {
        return;
      }

      const optionId = Number.parseInt(voteMatch[1] ?? "", 10);
      if (!Number.isFinite(optionId)) {
        return;
      }

      const username = tags["display-name"] ?? tags.username;
      if (!username) {
        return;
      }

      try {
        const updatedPoll = this.pollService.registerVote(username, optionId);
        this.pollGateway.emitVoteUpdate(updatedPoll);
      } catch {
        // Ignore invalid states (no running poll, etc.) to avoid noisy logs.
      }
    });

    await this.client.connect();
    console.log("Twitch bot connected.");
  }
}
