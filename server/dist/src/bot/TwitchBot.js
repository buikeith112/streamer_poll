import tmi from "tmi.js";
const VOTE_COMMAND_REGEX = /^!vote\s+(\d+)$/i;
export class TwitchBot {
    config;
    pollService;
    pollGateway;
    client = null;
    constructor(config, pollService, pollGateway) {
        this.config = config;
        this.pollService = pollService;
        this.pollGateway = pollGateway;
    }
    async connect() {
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
            }
            catch {
                // Ignore invalid states (no running poll, etc.) to avoid noisy logs.
            }
        });
        await this.client.connect();
        console.log("Twitch bot connected.");
    }
}
