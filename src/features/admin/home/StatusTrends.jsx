import PropTypes from "prop-types";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  SubTitle,
  Tooltip,
  Legend,
} from "chart.js";
import { config } from "../../../../wildfind.config.js";
import { statusTrends } from "./chart-data";
import styles from "./StatusTrends.module.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, SubTitle, Tooltip, Legend);

// "key" is the name statusTrends gives each count.
const SERIES = [
  { key: "claimed", label: "Claimed", color: config.colors.primary },
  { key: "pending", label: "Pending", color: config.colors.accent },
  { key: "denied", label: "Denied", color: config.colors.accentWarm },
];

const chartData = ({ days, ...counts }) => ({
  labels: days.map((day) => day.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit" })),
  datasets: SERIES.map(({ key, label, color }) => ({
    label,
    data: counts[key],
    backgroundColor: color,
    borderRadius: 10,
    maxBarThickness: 18,
  })),
});

const OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
      align: "center", // "end" can push the last label out of view
      labels: {
        boxWidth: 35.98,
        boxHeight: 7.38,
        padding: 20,
        font: {
          family: "Poppins",
          size: 12,
          weight: "400",
        },
        color: "#616060",
        usePointStyle: false,
      },
    },
    title: {
      display: true,
      text: "Status Trends",
      align: "start",
      font: {
        family: "Lato",
        size: 30,
        weight: "700",
      },
      color: "#424242",
      padding: {
        top: 10,
        bottom: 10,
      },
    },
    subtitle: {
      display: true,
      text: "Last 7 days",
      align: "start",
      font: {
        family: "Poppins",
        size: 14,
        weight: "500",
      },
      color: "#534D4D",
      padding: {
        top: 0,
        bottom: 20,
      },
      position: "top",
    },
    tooltip: {
      backgroundColor: "#424242",
      titleFont: {
        family: "Poppins",
        size: 14,
        weight: "600",
      },
      bodyFont: {
        family: "Poppins",
        size: 12,
      },
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        font: {
          family: "Poppins",
          size: 16,
          weight: "600",
        },
        color: "#616060",
      },
    },
    y: {
      beginAtZero: true,
      suggestedMax: 5,
      ticks: {
        precision: 0,
        font: {
          family: "Poppins",
          size: 14,
          weight: "600",
        },
        color: "#424242",
      },
      grid: {
        color: "#7B7474",
        borderDash: [2, 2],
      },
    },
  },
};

const StatusTrends = ({ history, requests }) => (
  <div className={styles.container}>
    <div className={styles.chart}>
      <Bar data={chartData(statusTrends(history, requests))} options={OPTIONS} />
    </div>
  </div>
);

StatusTrends.propTypes = {
  history: PropTypes.arrayOf(PropTypes.object).isRequired,
  requests: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default StatusTrends;
