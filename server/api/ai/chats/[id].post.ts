import { eq } from "drizzle-orm";
import { db, schema } from "hub:db";
import { z } from "zod";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateText,
  streamText,
  toUIMessageStream,
} from "ai";
import type { UIMessage } from "ai";

const DEFAULT_MODEL = "anthropic/claude-haiku-5.5";

const MODELS = [
  { value: "openai/gpt-5.6-luna", label: "GPT-5.6 Luna" },
  { value: "anthropic/claude-haiku-5.5", label: "Claude Haiku 5.5" },
  { value: "google/gemini-3-flash", label: "Gemini 3 Flash" },
];

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id", { decode: true })!;

  const { model = DEFAULT_MODEL, messages } = await readValidatedBody(event, (body) =>
    z
      .object({
        model: z
          .string()
          .refine((value) => MODELS.some((m) => m.value === value), {
            message: "Invalid model",
          })
          .optional(),
        messages: z.array(z.custom<UIMessage>()),
      })
      .parse(body)
  );

  // Fetch the chat from the database
  const chat = await db.query.chats.findFirst({
    where: (chat, { eq }) => eq(chat.id, id),
  });

  if (!chat) {
    throw createError({ status: 404, statusText: "Chat not found" });
  }

  // Generate a title for the chat if it doesn't have one
  if (!chat.title) {
    const { text: title } = await generateText({
      model: DEFAULT_MODEL,
      instructions: `Generate a short title (max 30 characters) based on the user's message. No quotes or punctuation.`,
      prompt: JSON.stringify(messages[0]),
    });

    await db.update(schema.chats).set({ title }).where(eq(schema.chats.id, id));
  }

  // Save the user message if it's a follow-up
  const lastMessage = messages[messages.length - 1];
  if (lastMessage?.role === "user" && messages.length > 1) {
    await db.insert(schema.messages).values({
      chatId: id,
      role: "user",
      parts: lastMessage.parts,
    });
  }

  const abortController = new AbortController();

  // Create the streaming response
  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const result = streamText({
        abortSignal: abortController.signal,
        model,
        instructions: `You are a helpful AI assistant. Be concise and friendly.`,
        messages: await convertToModelMessages(messages),
        providerOptions: {
          anthropic: {
            thinking: {
              type: "adaptive",
              display: "summarized",
            },
          },
          google: {
            thinkingConfig: {
              includeThoughts: true,
              thinkingLevel: "low",
            },
          },
          openai: {
            reasoningEffort: "low",
            reasoningSummary: "detailed",
          },
        },
      });

      // Notify the client that a title was generated
      if (!chat.title) {
        writer.write({
          type: "data-chat-title",
          data: { message: "Title generated" },
          transient: true,
        });
      }

      writer.merge(toUIMessageStream({ stream: result.stream }));
    },
    onEnd: async ({ messages }) => {
      // Save the assistant's response to the database
      await db.insert(schema.messages).values(
        messages.map((message) => ({
          chatId: chat.id,
          role: message.role as "user" | "assistant",
          parts: message.parts,
        }))
      );
    },
  });

  return createUIMessageStreamResponse({ stream });
});
