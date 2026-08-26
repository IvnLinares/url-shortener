<script setup lang="ts">
import { onMounted, ref } from "vue";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import QRCode from "qrcode";
import gsap from "gsap";

const props = defineProps<{ value: string; slug: string }>();

const dataUrl = ref("");
const panelRef = ref<HTMLElement | null>(null);

onMounted(async () => {
  dataUrl.value = await QRCode.toDataURL(props.value, {
    width: 180,
    margin: 1,
    color: { dark: "#0a0a0a", light: "#ffffff" },
  });
  if (panelRef.value) {
    gsap.from(panelRef.value, { height: 0, opacity: 0, duration: 0.3, ease: "power2.out" });
  }
});

function download() {
  const a = document.createElement("a");
  a.href = dataUrl.value;
  a.download = `${props.slug}-qr.png`;
  a.click();
}
</script>

<template>
  <div ref="panelRef" class="overflow-hidden flex items-center gap-4 pt-3">
    <img v-if="dataUrl" :src="dataUrl" alt="QR code" class="w-24 h-24 rounded-lg bg-white p-1.5" />
    <button
      v-if="dataUrl"
      type="button"
      @click="download"
      class="icon-btn text-sm inline-flex items-center gap-1.5"
    >
      <FontAwesomeIcon :icon="faDownload" />
      Descargar PNG
    </button>
  </div>
</template>
