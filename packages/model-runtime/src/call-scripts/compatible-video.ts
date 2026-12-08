// 插入可导出的脚本源码，保留各协议各自的提交字段。
export const compatibleVideoQuery = String.raw`function videoTaskId(payload) {
    const state = payload.data ?? payload;
    const id = state.id || state.task_id || state.request_id || payload.id || payload.task_id || payload.request_id;
    if (payload.error || state.error || !id) {
        throw new Error("video request failed");
    }
    return String(id);
}

async function videoGet(path, headers, responseType) {
    const delays = [1000, 2000, 4000];
    for (let attempt = 0; ; attempt += 1) {
        try {
            return await utils.request({
                method: "get",
                url: path,
                headers,
                ...(responseType ? { responseType } : {}),
                maxRedirects: 0,
            });
        } catch (error) {
            const status = error.response?.status;
            if (attempt >= delays.length || (status !== undefined && status !== 429 && status < 500)) throw error;
            await utils.sleep(delays[attempt]);
        }
    }
}

if (taskId) {
    const path = "/videos/" + encodeURIComponent(taskId);
    const payload = await videoGet(utils.http.url(path), { Authorization: "Bearer " + params.apiKey });
    const state = payload.data ?? payload;
    const status = String(state.status || state.state || state.task_status || payload.status || "").toLowerCase();
    if (payload.error || state.error || ["failed", "failure", "cancelled", "canceled", "expired", "error"].includes(status) || state.video?.respect_moderation === false) {
        return { status: "failed" };
    }
    if (["pending", "queued", "processing", "running", "in_progress", "created", "submitted", "not_start"].includes(status)) {
        const raw = state.progress ?? state.percentage ?? state.percent;
        const value = raw == null || raw === "" ? NaN : Number(String(raw).trim().replace(/%$/, ""));
        if (Number.isFinite(value)) {
            return { status: "pending", progress: Math.max(0, Math.min(100, value)) };
        }
        return { status: "pending" };
    }
    const url = state.video?.url || state.video_url || state.result_url || state.url || state.content?.video_url || state.content?.url || payload.url;
    if (["completed", "succeeded", "success", "done"].includes(status) || (!status && url)) {
        const target = url ? new URL(url, params.baseUrl) : new URL(utils.http.url(path + "/content"));
        if (!["http:", "https:"].includes(target.protocol) || target.username || target.password) {
            throw new Error("MODEL_RESULT_MISSING");
        }
        if (target.origin !== new URL(params.baseUrl).origin) return { status: "completed", result: { url } };
        const headers = { Authorization: "Bearer " + params.apiKey };
        const result = await videoGet(target.href, headers, "blob");
        return { status: "completed", result };
    }
    throw new Error("MODEL_RESULT_MISSING");
}
`;
