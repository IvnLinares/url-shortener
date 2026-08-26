<script setup lang="ts">
import { ref } from "vue";
import ShortenForm from "./components/ShortenForm.vue";
import LinkList from "./components/LinkList.vue";
import LinkStats from "./components/LinkStats.vue";
import { STATIC_MODE } from "./services/api";

const refreshKey = ref(0);
const selectedSlug = ref<string | null>(null);

function onCreated() {
  refreshKey.value++;
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow-sm">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <h1 class="text-xl font-bold text-gray-900">🧩 URL Shortener</h1>
      </div>
    </header>

    <main class="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <ShortenForm @created="onCreated" />
      <LinkList :refresh-key="refreshKey" @select="(slug) => (selectedSlug = slug)" />
      <LinkStats v-if="!STATIC_MODE" :slug="selectedSlug" />
    </main>
  </div>
</template>
