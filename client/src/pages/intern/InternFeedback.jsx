import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";

const InternFeedback = () => {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/reports/my");
      setReports(data.filter((report) => report.feedback));
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Manager Feedback</h1>
      <div className="mt-6 space-y-4">
        {reports.map((report) => (
          <GlassCard key={report._id}>
            <p className="text-xs text-white/50">Week {report.week}</p>
            <p className="mt-2 text-sm text-white/70">{report.feedback}</p>
            <p className="mt-2 text-xs text-white/50">Status: {report.status}</p>
          </GlassCard>
        ))}
        {reports.length === 0 && <p className="text-sm text-white/60">No feedback yet.</p>}
      </div>
    </div>
  );
};

export default InternFeedback;
