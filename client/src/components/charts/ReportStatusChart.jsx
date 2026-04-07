import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";

ChartJS.register(ArcElement, Tooltip);

const ReportStatusChart = ({ submitted = 0, approved = 0, rejected = 0 }) => {
  const data = {
    labels: ["Submitted", "Approved", "Rejected"],
    datasets: [
      {
        data: [submitted, approved, rejected],
        backgroundColor: ["#FBBF24", "#34D399", "#F87171"],
        borderWidth: 0
      }
    ]
  };

  return <Doughnut data={data} />;
};

export default ReportStatusChart;
