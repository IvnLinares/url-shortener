<script setup lang="ts">
import { computed } from "vue";
import { Line } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const props = defineProps<{ clicksByDay: Record<string, number> }>();

const isDark = document.documentElement.classList.contains("dark");
const lineColor = isDark ? "#f4f4f5" : "#0a0a0a";
const fillColor = isDark ? "rgba(244, 244, 245, 0.12)" : "rgba(10, 10, 10, 0.08)";
const gridColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.06)";
const tickColor = isDark ? "#a1a1aa" : "#52525b";

const chartData = computed(() => ({
  labels: Object.keys(props.clicksByDay),
  datasets: [
    {
      label: "Clics",
      data: Object.values(props.clicksByDay),
      borderColor: lineColor,
      backgroundColor: fillColor,
      tension: 0.35,
      fill: true,
      pointRadius: 3,
      pointBackgroundColor: lineColor,
    },
  ],
}));

const chartOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, ticks: { precision: 0, color: tickColor }, grid: { color: gridColor } },
    x: { ticks: { color: tickColor }, grid: { color: gridColor } },
  },
};
</script>

<template>
  <Line :data="chartData" :options="chartOptions" />
</template>
