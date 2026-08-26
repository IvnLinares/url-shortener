<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faGaugeHigh } from "@fortawesome/free-solid-svg-icons";
import gsap from "gsap";
import { fetchLinkStats, type LinkStats } from "../services/api";
import ClickTimeline from "./charts/ClickTimeline.vue";
import DeviceBreakdown from "./charts/DeviceBreakdown.vue";

const props = defineProps<{ slug: string | null }>();

const stats = ref<LinkStats | null>(null);
const loading = ref(false);
const panelRef = ref<HTMLElement | null>(null);

async function load() {
  if (!props.slug) {
    stats.value = null;
    return;
  }
  loading.value = true;
  try {
    stats.value = await fetchLinkStats(props.slug);
    await nextTick();
    if (panelRef.value) {
      gsap.from(panelRef.value, { y: 14, opacity: 0, duration: 0.4, ease: "power2.out" });
    }
  } finally {
    loading.value = false;
  }
}

watch(() => props.slug, load, { immediate: true });
</script>

<template>
  <div v-if="slug" ref="panelRef" class="glass p-5 sm:p-7 space-y-6">
    <p v-if="loading" class="text-muted text-sm">Cargando estadísticas...</p>
    <template v-else-if="stats">
      <div class="flex items-baseline justify-between gap-3">
        <h2 class="text-base sm:text-lg font-semibold flex items-center gap-2 truncate">
          <FontAwesomeIcon :icon="faGaugeHigh" />
          {{ stats.slug }}
        </h2>
        <span class="text-xl sm:text-2xl font-bold whitespace-nowrap">{{ stats.total_clicks }} clics</span>
      </div>

      <div>
        <h3 class="text-sm font-medium text-muted mb-2">Clics en el tiempo</h3>
        <ClickTimeline :clicks-by-day="stats.clicks_by_day" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 class="text-sm font-medium text-muted mb-2">Dispositivos</h3>
          <DeviceBreakdown :devices="stats.devices" />
        </div>
        <div>
          <h3 class="text-sm font-medium text-muted mb-2">Top referrers</h3>
          <ul class="text-sm divide-y" style="border-color: var(--border)">
            <li v-for="[ref, count] in stats.top_referrers" :key="ref" class="flex justify-between py-1.5">
              <span class="text-muted truncate">{{ ref }}</span>
              <span class="font-medium">{{ count }}</span>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>
