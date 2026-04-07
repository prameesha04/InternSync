import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";
import RichTextEditor from "../../components/RichTextEditor";

const InternReports = () => {
  const [content, setContent] = useState("");
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");

  const loadReports = async () => {
    const { data } = await api.get("/reports/my");
    setReports(data);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/reports", { content });
      setContent("");
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Weekly Report</h1>
      <GlassCard className="mt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <RichTextEditor value={content} onChange={setContent} />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button className="rounded-full bg-gradient-to-r from-neon to-ocean px-6 py-2 text-sm font-semibold">
            Submit Report
          </button>
        </form>
      </GlassCard>

      <GlassCard className="mt-6">
        <h3 className="text-lg font-semibold">My Reports</h3>
        <div className="mt-4 space-y-4">
          {reports.map((report) => (
            <div key={report._id} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Week {report.week}</p>
                <span className="text-xs text-white/60">{report.status}</span>
              </div>
              <div className="mt-2 text-sm text-white/70" dangerouslySetInnerHTML={{ __html: report.content }} />
              {report.feedback && (
                <p className="mt-2 text-xs text-emerald-300">Feedback: {report.feedback}</p>
              )}
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default InternReports;
