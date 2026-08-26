<script setup lang="ts">
import { ref } from "vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faSun, faMoon } from "@fortawesome/free-solid-svg-icons";
import gsap from "gsap";
import { useTheme } from "../composables/useTheme";

const { isDark, toggle } = useTheme();
const iconRef = ref<HTMLElement | null>(null);

function onToggle() {
  if (iconRef.value) {
    gsap.fromTo(
      iconRef.value,
      { rotate: 0, scale: 0.6, opacity: 0 },
      { rotate: 180, scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)" }
    );
  }
  toggle();
}
</script>

<template>
  <button
    type="button"
    @click="onToggle"
    aria-label="Toggle dark mode"
    class="glass w-10 h-10 flex items-center justify-center rounded-full icon-btn"
  >
    <span ref="iconRef" class="inline-flex">
      <FontAwesomeIcon :icon="isDark ? faSun : faMoon" />
    </span>
  </button>
</template>
