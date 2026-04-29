import { createServer } from "node:http";
import { Server as SocketServer } from "socket.io";
import { createApp } from "./app.js";
import { TwitchBot } from "./bot/TwitchBot.js";
import { loadConfig } from "./config/env.js";
import { PollService } from "./services/PollService.js";
import { PollSocketGateway } from "./sockets/PollSocketGateway.js";
const config = loadConfig();
const pollService = new PollService();
const httpServer = createServer();
const io = new SocketServer(httpServer, {
    cors: {
        origin: "*",
    },
});
const pollGateway = new PollSocketGateway(io, pollService);
const app = createApp(pollService, pollGateway);
httpServer.on("request", app);
const twitchBot = new TwitchBot({
    enabled: config.twitch.enabled,
    channel: config.twitch.channel,
    username: config.twitch.username,
    oauthToken: config.twitch.oauthToken,
}, pollService, pollGateway);
io.on("connection", (socket) => {
    if (pollService.hasPoll()) {
        socket.emit("poll:update", pollService.getSnapshot());
    }
});
httpServer.listen(config.port, () => {
    pollGateway.startTicker();
    void twitchBot.connect();
    console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
});
