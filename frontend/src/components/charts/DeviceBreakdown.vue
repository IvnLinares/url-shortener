<script setup lang="ts">
import { computed } from "vue";
import { Doughnut } from "vue-chartjs";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const props = defineProps<{ devices: Record<string, number> }>();

const palette = ["#4f46e5", "#06b6d4", "#f59e0b", "#ef4444", "#10b981"];

const chartData = computed(() => ({
  labels: Object.keys(props.devices),
  datasets: [
    {
      data: Object.values(props.devices),
      backgroundColor: palette,
    },
  ],
}));

const chartOptions = { responsive: true, plugins: { legend: { position: "bottom" as const } } };
</script>

<template>
  <Doughnut :data="chartData" :options="chartOptions" />
</template>
