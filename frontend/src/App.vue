<script setup lang="ts">
import { onMounted, ref, type ComponentPublicInstance } from "vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faLink, faHeart } from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import gsap from "gsap";
import ShortenForm from "./components/ShortenForm.vue";
import LinkList from "./components/LinkList.vue";
import LinkStats from "./components/LinkStats.vue";
import ThemeToggle from "./components/ThemeToggle.vue";
import { STATIC_MODE, REPO_URL } from "./services/api";

const refreshKey = ref(0);
const selectedSlug = ref<string | null>(null);

const headerRef = ref<HTMLElement | null>(null);
const mainRef = ref<HTMLElement | null>(null);
const blobRefs = ref<HTMLElement[]>([]);

function onCreated() {
  refreshKey.value++;
}

function setBlobRef(el: Element | ComponentPublicInstance | null) {
  if (el instanceof HTMLElement) blobRefs.value.push(el);
}

onMounted(() => {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(headerRef.value, { y: -24, opacity: 0, duration: 0.6 }).from(
    mainRef.value ? Array.from(mainRef.value.children) : [],
    { y: 24, opacity: 0, duration: 0.6, stagger: 0.12 },
    "-=0.3"
  );

  blobRefs.value.forEach((blob, i) => {
    gsap.to(blob, {
      x: i % 2 === 0 ? 60 : -50,
      y: i % 2 === 0 ? -40 : 50,
      duration: 10 + i * 3,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  });
});
</script>

<template>
  <div class="min-h-screen relative">
    <div class="blob-field">
      <div :ref="setBlobRef" class="blob w-72 h-72 sm:w-96 sm:h-96 top-[-6rem] left-[-4rem]" />
      <div :ref="setBlobRef" class="blob w-64 h-64 sm:w-80 sm:h-80 top-1/3 right-[-5rem]" />
      <div :ref="setBlobRef" class="blob w-72 h-72 sm:w-96 sm:h-96 bottom-[-6rem] left-1/4" />
    </div>

    <div class="relative z-10 flex flex-col min-h-screen">
      <header ref="headerRef" class="px-4 sm:px-6 py-4 sm:py-5">
        <div class="max-w-3xl mx-auto glass-strong rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="w-9 h-9 rounded-full btn-mono flex items-center justify-center text-sm">
              <FontAwesomeIcon :icon="faLink" />
            </span>
            <h1 class="text-base sm:text-lg font-semibold tracking-tight">URL Shortener</h1>
          </div>
          <div class="flex items-center gap-2 sm:gap-3">
            <a
              :href="REPO_URL"
              target="_blank"
              rel="noopener"
              class="w-10 h-10 glass flex items-center justify-center rounded-full icon-btn"
              aria-label="View source on GitHub"
            >
              <FontAwesomeIcon :icon="faGithub" />
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main ref="mainRef" class="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
        <ShortenForm @created="onCreated" />
        <LinkList :refresh-key="refreshKey" @select="(slug) => (selectedSlug = slug)" />
        <LinkStats v-if="!STATIC_MODE" :slug="selectedSlug" />
      </main>

      <footer class="px-4 sm:px-6 py-6 text-center text-xs text-muted">
        <p class="inline-flex items-center gap-1.5">
          Desarrollado con
          <FontAwesomeIcon :icon="faHeart" style="color: #ef4444" />
          por IvnLinares
        </p>
      </footer>
    </div>
  </div>
</template>
