const API_BASE_URL = "http://localhost:4000/api/poll";
async function request(path, init) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
            "Content-Type": "application/json",
        },
        ...init,
    });
    if (response.status === 204) {
        return undefined;
    }
    const payload = (await response.json());
    if (!response.ok) {
        throw new Error(payload.error ?? "Request failed.");
    }
    return payload.poll;
}
export const pollApi = {
    getCurrentPoll: () => request("/"),
    createPoll: (input) => request("/create", {
        method: "POST",
        body: JSON.stringify(input),
    }),
    startPoll: () => request("/start", {
        method: "POST",
    }),
    endPoll: () => request("/end", {
        method: "POST",
    }),
    resetPoll: () => request("/reset", {
        method: "POST",
    }),
};
