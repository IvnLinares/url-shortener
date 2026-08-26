<script setup lang="ts">
import { nextTick, ref } from "vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faWandMagicSparkles,
  faCopy,
  faCheck,
  faTriangleExclamation,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";
import gsap from "gsap";
import { STATIC_MODE, buildIssueUrl, shortenUrl } from "../services/api";

const emit = defineEmits<{ created: [] }>();

const url = ref("");
const customSlug = ref("");
const expiresInDays = ref("");
const result = ref<{ short_url: string } | null>(null);
const error = ref("");
const copied = ref(false);
const loading = ref(false);
const resultRef = ref<HTMLElement | null>(null);

function submitStatic() {
  if (!url.value) return;
  const days = expiresInDays.value ? Number(expiresInDays.value) : undefined;
  window.open(buildIssueUrl(url.value, customSlug.value || undefined, days), "_blank");
}

async function submitDynamic() {
  error.value = "";
  result.value = null;
  loading.value = true;
  try {
    const days = expiresInDays.value ? Number(expiresInDays.value) : null;
    const expiresAt = days ? new Date(Date.now() + days * 86400000).toISOString() : null;
    const res = await shortenUrl({
      url: url.value,
      custom_slug: customSlug.value || null,
      expires_at: expiresAt,
    });
    result.value = res;
    url.value = "";
    customSlug.value = "";
    expiresInDays.value = "";
    emit("created");
    await nextTick();
    if (resultRef.value) {
      gsap.from(resultRef.value, { y: 12, opacity: 0, duration: 0.4, ease: "power2.out" });
    }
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
  <form @submit.prevent="submit" class="glass p-5 sm:p-7 space-y-4 sm:space-y-5">
    <p v-if="STATIC_MODE" class="text-sm text-muted flex items-start gap-2">
      <FontAwesomeIcon :icon="faArrowUpRightFromSquare" class="mt-0.5 shrink-0" />
      Este sitio corre 100% en GitHub Pages: crear un link abre un GitHub Issue que un Action procesa
      automáticamente y publica el redirect en unos minutos.
    </p>

    <div>
      <label class="block text-sm font-medium mb-1.5 text-muted">URL a acortar</label>
      <input
        v-model="url"
        type="url"
        required
        placeholder="https://example.com/very/long/url"
        class="field-mono w-full rounded-xl px-4 py-2.5 text-sm sm:text-base"
      />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium mb-1.5 text-muted">Slug personalizado (opcional)</label>
        <input
          v-model="customSlug"
          type="text"
          placeholder="mi-link"
          class="field-mono w-full rounded-xl px-4 py-2.5 text-sm sm:text-base"
        />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1.5 text-muted">Expira en días (opcional)</label>
        <input
          v-model="expiresInDays"
          type="number"
          min="1"
          placeholder="30"
          class="field-mono w-full rounded-xl px-4 py-2.5 text-sm sm:text-base"
        />
      </div>
    </div>

    <button
      type="submit"
      :disabled="loading"
      class="btn-mono w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
    >
      <FontAwesomeIcon :icon="faWandMagicSparkles" />
      {{ STATIC_MODE ? "Solicitar link" : loading ? "Acortando..." : "Acortar" }}
    </button>

    <p v-if="error" class="text-sm flex items-center gap-2" style="color: #ef4444">
      <FontAwesomeIcon :icon="faTriangleExclamation" />
      {{ error }}
    </p>

    <div
      v-if="result"
      ref="resultRef"
      class="flex items-center justify-between gap-3 glass rounded-xl px-4 py-3"
    >
      <a :href="result.short_url" target="_blank" class="font-medium truncate text-sm sm:text-base">
        {{ result.short_url }}
      </a>
      <button type="button" @click="copy" class="icon-btn shrink-0 text-sm inline-flex items-center gap-1.5">
        <FontAwesomeIcon :icon="copied ? faCheck : faCopy" />
        <span class="hidden sm:inline">{{ copied ? "Copiado" : "Copiar" }}</span>
      </button>
    </div>
  </form>
</template>
