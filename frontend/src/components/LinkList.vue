<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { fetchLinks, type LinkSummary } from "../services/api";

const props = defineProps<{ refreshKey: number }>();
const emit = defineEmits<{ select: [slug: string] }>();

const links = ref<LinkSummary[]>([]);
const loading = ref(false);

async function load() {
  loading.value = true;
  try {
    links.value = await fetchLinks();
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(() => props.refreshKey, load);
</script>

<template>
  <div class="bg-white rounded-lg shadow p-6">
    <h2 class="text-lg font-semibold mb-4">Your links</h2>
    <p v-if="loading" class="text-gray-500 text-sm">Loading...</p>
    <p v-else-if="links.length === 0" class="text-gray-500 text-sm">No links yet. Create one above.</p>
    <ul v-else class="divide-y divide-gray-100">
      <li v-for="link in links" :key="link.slug" class="py-3">
        <button @click="emit('select', link.slug)" class="w-full text-left flex items-center justify-between gap-4 hover:bg-gray-50 -mx-2 px-2 py-1 rounded">
          <div class="min-w-0">
            <p class="text-indigo-600 font-medium truncate">{{ link.short_url }}</p>
            <p class="text-gray-500 text-sm truncate">{{ link.original_url }}</p>
          </div>
          <span class="text-sm text-gray-700 whitespace-nowrap">{{ link.click_count }} clicks</span>
        </button>
      </li>
    </ul>
  </div>
</template>
