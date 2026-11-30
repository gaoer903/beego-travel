<template>
  <div class="ai-chat-container">
    <div
      v-for="(m, index) in messages"
      :key="m.id ? m.id : index"
    >
      {{ m.role === "user" ? "User: " : "AI: " }}
      <div
        v-for="(part, index) in m.parts"
        :key="`${m.id}-${part.type}-${index}`"
      >
        <div v-if="part.type === 'text'">{{ part.text }}</div>
      </div>
    </div>
    <UForm
      :state="chatState"
      @submit="handleSubmit"
    >
      <UFormField name="userInput">
        <UTextarea
          v-model="chatState.userInput"
          class="w-full"
          placeholder="Say something..."
        />
      </UFormField>
      <UButton
        type="submit"
        class="mt-2"
      >
        发送
      </UButton>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import { useChat } from "@ai-sdk/vue";
import { DefaultChatTransport } from "ai";

const chatState = reactive({
  userInput: "",
});

const { messages, sendMessage } = useChat({
  transport: new DefaultChatTransport({
    api: "/api/chat",
  }),
});

console.log("messages", messages);

const handleSubmit = (e: Event) => {
  e.preventDefault();
  sendMessage({ text: chatState.userInput });
  chatState.userInput = "";
};
</script>

<style lang="scss">
.ai-chat-container {
  width: 800px;
  margin: 12px auto;
}
</style>
