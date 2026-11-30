import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export const dashscope = createOpenAICompatible({
  name: "dashscope",
  baseURL: process.env.DASHSCOPE_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1",
  apiKey: process.env.DASHSCOPE_API_KEY,
});
