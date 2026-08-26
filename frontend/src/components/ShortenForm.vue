<script setup lang="ts">
import { ref } from "vue";
import { STATIC_MODE, buildIssueUrl, shortenUrl } from "../services/api";

const emit = defineEmits<{ created: [] }>();

const url = ref("");
const customSlug = ref("");
const result = ref<{ short_url: string } | null>(null);
const error = ref("");
const copied = ref(false);
const loading = ref(false);

function submitStatic() {
  if (!url.value) return;
  window.open(buildIssueUrl(url.value, customSlug.value || undefined), "_blank");
}

async function submitDynamic() {
  error.value = "";
  result.value = null;
  loading.value = true;
  try {
    const res = await shortenUrl({
      url: url.value,
      custom_slug: customSlug.value || null,
    });
    result.value = res;
    url.value = "";
    customSlug.value = "";
    emit("created");
  } catch (e: any) {
    error.value = e?.response?.data?.detail || "Something went wrong";
  } finally {
    loading.value = false;
  }
}

function submit() {
  if (STATIC_MODE) {
    submitStatic();
  } else {
    submitDynamic();
  }
}

async function copy() {
  if (!result.value) return;
  await navigator.clipboard.writeText(result.value.short_url);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}
</script>

<template>
  <form @submit.prevent="submit" class="bg-white rounded-lg shadow p-6 space-y-4">
    <p v-if="STATIC_MODE" class="text-sm text-gray-500">
      Este sitio corre 100% en GitHub Pages: crear un link abre un GitHub Issue que un Action procesa
      automáticamente y publica el redirect en unos minutos.
    </p>
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">URL to shorten</label>
      <input
        v-model="url"
        type="url"
        required
        placeholder="https://example.com/very/long/url"
        class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">Custom slug (optional)</label>
      <input
        v-model="customSlug"
        type="text"
        placeholder="my-link"
        class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
    <button
      type="submit"
      :disabled="loading"
      class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
    >
      {{ STATIC_MODE ? "Solicitar link (abre GitHub Issue)" : loading ? "Shortening..." : "Shorten" }}
    </button>

    <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

    <div v-if="result" class="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-md p-3">
      <a :href="result.short_url" target="_blank" class="text-indigo-600 font-medium">{{ result.short_url }}</a>
      <button type="button" @click="copy" class="text-sm text-gray-600 hover:text-gray-900">
        {{ copied ? "Copied!" : "Copy" }}
      </button>
    </div>
  </form>
</template>
