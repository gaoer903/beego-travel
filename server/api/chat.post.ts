import type { UIMessage } from "ai";
import {
  streamText,
  convertToModelMessages,
  createGateway,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from "ai";
import { dashscope } from "../utils/ai";

export default defineEventHandler(async (event) => {
  const apiKey = useRuntimeConfig().aiGatewayApiKey as string | undefined;
  if (!apiKey) throw new Error("Missing AI Gateway API key");
  // 走vercel的AI网关代理方式，此处不用，直走国内AI provider
  const gateway = createGateway({
    apiKey,
  });

  try {
    const { messages, model }: { messages: UIMessage[]; model: string } = await readBody(event);

    const result = streamText({
      model: dashscope(model || "qwen3.8-max-0902"),
      messages: await convertToModelMessages(messages),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error("streamText error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
