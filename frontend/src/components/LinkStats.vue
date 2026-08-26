<script setup lang="ts">
import { ref, watch } from "vue";
import { fetchLinkStats, type LinkStats } from "../services/api";
import ClickTimeline from "./charts/ClickTimeline.vue";
import DeviceBreakdown from "./charts/DeviceBreakdown.vue";

const props = defineProps<{ slug: string | null }>();

const stats = ref<LinkStats | null>(null);
const loading = ref(false);

async function load() {
  if (!props.slug) {
    stats.value = null;
    return;
  }
  loading.value = true;
  try {
    stats.value = await fetchLinkStats(props.slug);
  } finally {
    loading.value = false;
  }
}

watch(() => props.slug, load, { immediate: true });
</script>

<template>
  <div v-if="slug" class="bg-white rounded-lg shadow p-6 space-y-6">
    <p v-if="loading" class="text-gray-500 text-sm">Loading stats...</p>
    <template v-else-if="stats">
      <div class="flex items-baseline justify-between">
        <h2 class="text-lg font-semibold">Stats for {{ stats.slug }}</h2>
        <span class="text-2xl font-bold text-indigo-600">{{ stats.total_clicks }} clicks</span>
      </div>

      <div>
        <h3 class="text-sm font-medium text-gray-700 mb-2">Clicks over time</h3>
        <ClickTimeline :clicks-by-day="stats.clicks_by_day" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 class="text-sm font-medium text-gray-700 mb-2">Devices</h3>
          <DeviceBreakdown :devices="stats.devices" />
        </div>
        <div>
          <h3 class="text-sm font-medium text-gray-700 mb-2">Top referrers</h3>
          <ul class="text-sm divide-y divide-gray-100">
            <li v-for="[ref, count] in stats.top_referrers" :key="ref" class="flex justify-between py-1">
              <span class="text-gray-600 truncate">{{ ref }}</span>
              <span class="font-medium">{{ count }}</span>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>
