import type { CallScript } from "@infinite-canvas/shared/models";
import { createCallScriptSource } from "./template.js";

import { compatibleVideoQuery } from "./compatible-video.js";

export const grok2apiScripts: CallScript[] = [
    {
        id: "grok2api-video",
        name: "Grok2API / Sub2API 视频",
        description: "POST /v1/videos/generations\n查询：GET /v1/videos/{request_id}\n支持文生、单张首帧、多图参考；不支持尾帧、视频或音频素材。声音与水印由服务决定。",
        logo: "/icons/grok.svg",
        invertInDark: true,
        capability: "video",
        source: createCallScriptSource("video", String.raw`const {
    model,
    prompt,
    images,
    videos,
    audios,
    taskId,
    options,
    utils,
} = params;
${compatibleVideoQuery}
// 尾帧和音视频文件参考不受支持，不丢弃素材或改为其他用途。
if (
    videos.length ||
    audios.length ||
    (options.mode === "frames" && images.length > 1)
) {
    throw new Error("SCRIPT_VIDEO_REFERENCES_UNSUPPORTED");
}
// duration 接受整数字符串；声音、水印、尾帧等未支持字段不能提交。
const data = {
    model,
    prompt,
    duration: options.seconds,
    aspect_ratio: options.ratio,
    resolution: options.resolution,
};
const references = [];
for (const source of images) {
    references.push({
        url: source.startsWith("blob:") ? await utils.toDataUrl(source) : source,
    });
}
if (references.length) {
    if (options.mode === "reference") {
        data.reference_images = references;
    } else {
        data.image = references[0];
    }
}
const created = await utils.http.post("/videos/generations", data);
return { id: videoTaskId(created) };`),
    },
];
