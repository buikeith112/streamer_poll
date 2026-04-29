import { config } from "dotenv";

config();

export interface AppConfig {
  port: number;
  nodeEnv: string;
  twitch: {
    enabled: boolean;
    channel: string | undefined;
    username: string | undefined;
    oauthToken: string | undefined;
  };
}

export function loadConfig(): AppConfig {
  const portRaw = process.env.PORT ?? "4000";
  const port = Number.parseInt(portRaw, 10);

  if (!Number.isFinite(port) || port <= 0) {
    throw new Error("PORT must be a positive integer.");
  }

  return {
    port,
    nodeEnv: process.env.NODE_ENV ?? "development",
    twitch: {
      enabled: process.env.TWITCH_BOT_ENABLED === "true",
      channel: process.env.TWITCH_CHANNEL,
      username: process.env.TWITCH_BOT_USERNAME,
      oauthToken: process.env.TWITCH_BOT_OAUTH,
    },
  };
}
