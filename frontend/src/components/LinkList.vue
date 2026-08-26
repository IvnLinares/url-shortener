<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from "vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faArrowUpRightFromSquare, faChartLine, faLinkSlash, faTrash } from "@fortawesome/free-solid-svg-icons";
import gsap from "gsap";
import { buildDeleteIssueUrl, fetchLinks, STATIC_MODE, type LinkSummary } from "../services/api";

const props = defineProps<{ refreshKey: number }>();
const emit = defineEmits<{ select: [slug: string] }>();

const links = ref<LinkSummary[]>([]);
const loading = ref(false);
const listRef = ref<HTMLElement | null>(null);

async function load() {
  loading.value = true;
  try {
    links.value = await fetchLinks();
    await nextTick();
    if (listRef.value) {
      gsap.from(listRef.value.children, {
        y: 10,
        opacity: 0,
        duration: 0.35,
        stagger: 0.06,
        ease: "power2.out",
      });
    }
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(() => props.refreshKey, load);
</script>

<template>
  <div class="glass p-5 sm:p-7">
    <h2 class="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
      <FontAwesomeIcon :icon="faChartLine" />
      Tus links
    </h2>

    <p v-if="loading" class="text-muted text-sm">Cargando...</p>

    <p v-else-if="links.length === 0" class="text-muted text-sm flex items-center gap-2">
      <FontAwesomeIcon :icon="faLinkSlash" />
      Aún no hay links. Crea uno arriba.
    </p>

    <ul v-else ref="listRef" class="divide-y" style="border-color: var(--border)">
      <li v-for="link in links" :key="link.slug" class="py-3">
        <component
          :is="STATIC_MODE ? 'div' : 'button'"
          @click="!STATIC_MODE && emit('select', link.slug)"
          class="w-full text-left flex items-center justify-between gap-4 rounded-lg transition-colors"
          :class="STATIC_MODE ? '' : 'hover:bg-black/5 dark:hover:bg-white/5 -mx-2 px-2 py-1'"
        >
          <div class="min-w-0">
            <a
              :href="link.short_url"
              target="_blank"
              @click.stop
              class="font-medium truncate flex items-center gap-1.5 text-sm sm:text-base"
            >
              {{ link.short_url }}
              <FontAwesomeIcon :icon="faArrowUpRightFromSquare" class="text-xs text-muted" />
            </a>
            <p class="text-muted text-xs sm:text-sm truncate">{{ link.original_url }}</p>
          </div>
          <span v-if="!STATIC_MODE" class="text-xs sm:text-sm text-muted whitespace-nowrap">
            {{ link.click_count }} clics
          </span>
          <a
            v-else
            :href="buildDeleteIssueUrl(link.slug)"
            target="_blank"
            @click.stop
            class="icon-btn shrink-0 px-1"
            :aria-label="`Eliminar ${link.slug}`"
            title="Eliminar link"
          >
            <FontAwesomeIcon :icon="faTrash" />
          </a>
        </component>
      </li>
    </ul>
  </div>
</template>
