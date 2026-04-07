import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

const WeeklyProgressChart = ({ dataPoints }) => {
  const data = {
    labels: dataPoints.map((point) => point.week),
    datasets: [
      {
        label: "Reports",
        data: dataPoints.map((point) => point.reports),
        borderColor: "#2D8CFF",
        backgroundColor: "rgba(45, 140, 255, 0.2)",
        tension: 0.35
      }
    ]
  };

  const options = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#94a3b8" } },
      y: { grid: { color: "rgba(148, 163, 184, 0.1)" }, ticks: { color: "#94a3b8" } }
    }
  };

  return <Line data={data} options={options} />;
};

export default WeeklyProgressChart;
