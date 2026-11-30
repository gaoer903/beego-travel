import type { UIMessage } from "ai";
import { db, schema } from "hub:db";
import { z } from "zod";

//创建用于初始化新聊天并将第一条消息保存到数据库的处理器函数
export default defineEventHandler(async (event) => {
  const { message } = await readValidatedBody(
    event,
    z.object({
      message: z.custom<UIMessage>(),
    }).parse
  );

  // Create a new chat
  const [chat] = await db.insert(schema.chats).values({}).returning();

  // Save the first user message
  await db.insert(schema.messages).values({
    chatId: chat.id,
    role: "user",
    parts: message.parts,
  });

  return chat;
});
