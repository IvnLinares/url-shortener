<script setup lang="ts">
import { computed } from "vue";
import { Doughnut } from "vue-chartjs";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const props = defineProps<{ devices: Record<string, number> }>();

const isDark = document.documentElement.classList.contains("dark");
const palette = isDark
  ? ["#f4f4f5", "#a1a1aa", "#71717a", "#3f3f46", "#27272a"]
  : ["#0a0a0a", "#52525b", "#a1a1aa", "#d4d4d8", "#e4e4e7"];
const legendColor = isDark ? "#a1a1aa" : "#52525b";
const borderColor = isDark ? "#08080a" : "#f2f2f2";

const chartData = computed(() => ({
  labels: Object.keys(props.devices),
  datasets: [
    {
      data: Object.values(props.devices),
      backgroundColor: palette,
      borderColor,
      borderWidth: 2,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  plugins: {
    legend: { position: "bottom" as const, labels: { color: legendColor } },
  },
};
</script>

<template>
  <Doughnut :data="chartData" :options="chartOptions" />
</template>
