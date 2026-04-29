import type { CreatePollPayload, PollSnapshot } from "../types/poll";

const API_BASE_URL = "http://localhost:4000/api/poll";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...init,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json()) as { poll?: PollSnapshot; error?: string };
  if (!response.ok) {
    throw new Error(payload.error ?? "Request failed.");
  }

  return payload.poll as T;
}

export const pollApi = {
  getCurrentPoll: () => request<PollSnapshot>("/"),
  createPoll: (input: CreatePollPayload) =>
    request<PollSnapshot>("/create", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  startPoll: () =>
    request<PollSnapshot>("/start", {
      method: "POST",
    }),
  endPoll: () =>
    request<PollSnapshot>("/end", {
      method: "POST",
    }),
  resetPoll: () =>
    request<void>("/reset", {
      method: "POST",
    }),
};
