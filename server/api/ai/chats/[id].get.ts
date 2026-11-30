import { asc, eq } from "drizzle-orm";
import { db, schema } from "hub:db";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id", { decode: true })!;

  const chat = await db.query.chats.findFirst({
    where: eq(schema.chats.id, id),
    with: {
      messages: {
        orderBy: () => asc(schema.messages.createdAt),
      },
    },
  });

  if (!chat) {
    throw createError({ status: 404, statusText: "Chat not found" });
  }

  return chat;
});
