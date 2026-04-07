import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";

ChartJS.register(ArcElement, Tooltip);

const CompletionChart = ({ completed, total }) => {
  const remaining = Math.max(total - completed, 0);
  const data = {
    labels: ["Completed", "Remaining"],
    datasets: [
      {
        data: [completed, remaining],
        backgroundColor: ["#7C5CFF", "#1F2A44"],
        borderWidth: 0
      }
    ]
  };
  return <Doughnut data={data} />;
};

export default CompletionChart;
