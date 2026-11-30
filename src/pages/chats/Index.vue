<template>
  <!-- Nuxt UI 版本不兼容-->
  <!-- <UDashboardPanel
    :ui="{ body: 'p-0 sm:p-0' }"
    resizable
  >
    <template #body>
      <UContainer class="flex min-h-dvh flex-col justify-center gap-6 py-8">
        <h1 class="text-highlighted text-3xl font-bold sm:text-4xl">How can I help you today?</h1>

        <UChatPrompt
          v-model="userInput"
          :status="loading ? 'streaming' : 'ready'"
          variant="subtle"
          placeholder="Ask me anything..."
          @submit="createChat"
        >
          <UChatPromptSubmit color="neutral" />
        </UChatPrompt>
      </UContainer>
    </template>
  </UDashboardPanel> -->
</template>

<script setup lang="ts">
const userInput = ref("");
const loading = ref(false);

async function createChat() {
  if (!userInput.value.trim()) return;

  loading.value = true;

  // Create a new chat on the server
  const chat = await $fetch("/api/chats", {
    method: "POST",
    body: {
      message: {
        role: "user",
        parts: [{ type: "text", text: userInput.value }],
      },
    },
  });

  // Navigate to the chat page
  navigateTo(`/chat/${(chat as any).id}`);
}
</script>

<style scoped lang="scss"></style>
