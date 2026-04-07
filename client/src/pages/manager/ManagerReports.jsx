import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";
import StatCard from "../../components/StatCard";
import WeeklyProgressChart from "../../components/charts/WeeklyProgressChart";
import ReportStatusChart from "../../components/charts/ReportStatusChart";

const statusBadge = (status) => {
  const map = {
    submitted: "bg-amber-500/20 text-amber-300",
    approved: "bg-emerald-500/20 text-emerald-300",
    rejected: "bg-red-500/20 text-red-300"
  };
  return map[status] || "bg-white/10 text-white/60";
};

const presetOptions = [
  { id: "7d", label: "Last 7 Days", days: 7 },
  { id: "30d", label: "Last 30 Days", days: 30 },
  { id: "month", label: "This Month" }
];

const ManagerReports = () => {
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, limit: 8, total: 0 });
  const [analytics, setAnalytics] = useState(null);
  const [filters, setFilters] = useState({
    status: "",
    search: "",
    internName: "",
    startDate: "",
    endDate: ""
  });
  const [activePreset, setActivePreset] = useState("");
  const [sort, setSort] = useState({ sortBy: "date", sortOrder: "desc" });
  const [feedback, setFeedback] = useState({});
  const [selected, setSelected] = useState({});
  const [exporting, setExporting] = useState(false);

  const loadReports = async (pageOverride) => {
    const page = pageOverride || pagination.page;
    const { data } = await api.get("/reports", {
      params: {
        ...filters,
        page,
        limit: pagination.limit,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder
      }
    });
    setReports(data.data);
    setPagination(data.pagination);
    setSelected({});
  };

  useEffect(() => {
    const load = async () => {
      const { data: analyticsData } = await api.get("/dashboard/analytics");
      setAnalytics(analyticsData);
    };
    load();
  }, []);

  useEffect(() => {
    loadReports(1);
  }, [filters, sort]);

  const totals = useMemo(() => {
    const submitted = reports.filter((r) => r.status === "submitted").length;
    const approved = reports.filter((r) => r.status === "approved").length;
    const rejected = reports.filter((r) => r.status === "rejected").length;
    return { submitted, approved, rejected, total: pagination.total };
  }, [reports, pagination.total]);

  const handleStatus = async (id, status) => {
    await api.patch(`/reports/${id}/status`, { status });
    loadReports();
  };

  const handleFeedbackSave = async (id) => {
    await api.post(`/reports/${id}/feedback`, { feedback: feedback[id] || "" });
    setFeedback((prev) => ({ ...prev, [id]: "" }));
    loadReports();
  };

  const toggleSelect = (id) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allSelected = reports.length > 0 && reports.every((report) => selected[report._id]);

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected({});
      return;
    }
    const next = {};
    reports.forEach((report) => {
      next[report._id] = true;
    });
    setSelected(next);
  };

  const bulkAction = async (status) => {
    const ids = Object.keys(selected).filter((id) => selected[id]);
    if (ids.length === 0) return;
    await api.post("/reports/bulk/status", { reportIds: ids, status });
    loadReports();
  };

  const pageNumbers = useMemo(() => {
    const pages = pagination.pages || 1;
    return Array.from({ length: pages }, (_, i) => i + 1);
  }, [pagination.pages]);

  const handleExport = async (reportIds) => {
    setExporting(true);
    try {
      const { data } = await api.get("/reports/export/csv", {
        params: {
          ...filters,
          sortBy: sort.sortBy,
          sortOrder: sort.sortOrder,
          reportIds: reportIds && reportIds.length > 0 ? reportIds.join(",") : undefined
        },
        responseType: "blob"
      });
      const blob = new Blob([data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `internsync-reports-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const applyPreset = (preset) => {
    const now = new Date();
    let start = "";
    let end = "";
    if (preset.days) {
      const startDate = new Date();
      startDate.setDate(now.getDate() - preset.days);
      start = startDate.toISOString().slice(0, 10);
      end = now.toISOString().slice(0, 10);
    }
    if (preset.id === "month") {
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      start = startDate.toISOString().slice(0, 10);
      end = now.toISOString().slice(0, 10);
    }
    setActivePreset(preset.id);
    setFilters((prev) => ({ ...prev, startDate: start, endDate: end }));
  };

  useEffect(() => {
    if (!filters.startDate && !filters.endDate) {
      setActivePreset("");
    }
  }, [filters.startDate, filters.endDate]);

  const selectedIds = Object.keys(selected).filter((id) => selected[id]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Reports Dashboard</h1>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <StatCard label="Total Reports" value={totals.total} sub="All submissions" />
        <StatCard label="Approved" value={totals.approved} sub="Accepted" />
        <StatCard label="Rejected" value={totals.rejected} sub="Needs revision" />
        <StatCard label="Pending" value={totals.submitted} sub="Awaiting review" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <GlassCard>
          <h3 className="text-lg font-semibold">Status Split</h3>
          <div className="mt-6 h-56">
            <ReportStatusChart
              submitted={totals.submitted}
              approved={totals.approved}
              rejected={totals.rejected}
            />
          </div>
        </GlassCard>
        <GlassCard className="lg:col-span-2">
          <h3 className="text-lg font-semibold">Weekly Submissions</h3>
          <div className="mt-6 h-56">
            <WeeklyProgressChart dataPoints={analytics?.weeklyProgress || []} />
          </div>
        </GlassCard>
      </div>

      <GlassCard className="mt-8">
        <div className="flex flex-wrap items-center gap-2">
          {presetOptions.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              className={`rounded-full px-4 py-2 text-xs transition ${
                activePreset === preset.id ? "bg-white/20 text-white" : "border border-white/20 text-white/70"
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            onClick={() => {
              setFilters((prev) => ({ ...prev, startDate: "", endDate: "" }));
              setActivePreset("");
            }}
            className="rounded-full border border-white/20 px-4 py-2 text-xs text-white/70"
          >
            Clear
          </button>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[2fr_2fr_1fr_1fr_1fr_auto] lg:items-end">
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/60">Search</label>
            <input
              placeholder="Search report content"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/60">Intern name</label>
            <input
              placeholder="Filter by intern"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={filters.internName}
              onChange={(e) => setFilters({ ...filters, internName: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/60">Start date</label>
            <input
              type="date"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={filters.startDate}
              onChange={(e) => {
                setFilters({ ...filters, startDate: e.target.value });
                setActivePreset("");
              }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/60">End date</label>
            <input
              type="date"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={filters.endDate}
              onChange={(e) => {
                setFilters({ ...filters, endDate: e.target.value });
                setActivePreset("");
              }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/60">Status</label>
            <select
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All status</option>
              <option value="submitted">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/60">Sort</label>
            <select
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={`${sort.sortBy}-${sort.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split("-");
                setSort({ sortBy, sortOrder });
              }}
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="status-asc">Status A-Z</option>
              <option value="status-desc">Status Z-A</option>
              <option value="intern-asc">Intern A-Z</option>
              <option value="intern-desc">Intern Z-A</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={() => bulkAction("approved")}
            className="rounded-full bg-emerald-500/80 px-4 py-2 text-xs transition hover:bg-emerald-500"
          >
            Bulk Approve
          </button>
          <button
            onClick={() => bulkAction("rejected")}
            className="rounded-full bg-red-500/80 px-4 py-2 text-xs transition hover:bg-red-500"
          >
            Bulk Reject
          </button>
          <button
            onClick={() => handleExport()}
            className="rounded-full border border-white/20 px-4 py-2 text-xs transition hover:bg-white/10"
            disabled={exporting}
          >
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
          <button
            onClick={() => handleExport(selectedIds)}
            className="rounded-full border border-white/20 px-4 py-2 text-xs transition hover:bg-white/10"
            disabled={selectedIds.length === 0 || exporting}
          >
            Export Selected
          </button>
        </div>
      </GlassCard>

      <div className="mt-6 grid gap-4">
        {reports.map((report) => (
          <GlassCard key={report._id}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  className="rounded border-white/20 bg-white/5"
                  checked={!!selected[report._id]}
                  onChange={() => toggleSelect(report._id)}
                />
                <div>
                  <p className="text-lg font-semibold">{report.internId?.name || "Intern"}</p>
                  <p className="text-xs text-white/50">Week: {report.week}</p>
                </div>
              </label>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs ${statusBadge(report.status)}`}>
                  {report.status}
                </span>
                <span className="text-xs text-white/50">
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="mt-3 text-sm text-white/70" dangerouslySetInnerHTML={{ __html: report.content }} />

            <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
              <input
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
                placeholder={report.feedback ? `Feedback: ${report.feedback}` : "Add feedback"}
                value={feedback[report._id] || ""}
                onChange={(e) => setFeedback({ ...feedback, [report._id]: e.target.value })}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleFeedbackSave(report._id)}
                  className="rounded-full border border-white/20 px-4 py-2 text-xs"
                >
                  Save Feedback
                </button>
                <button
                  onClick={() => handleStatus(report._id, "approved")}
                  className="rounded-full bg-emerald-500/80 px-4 py-2 text-xs"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleStatus(report._id, "rejected")}
                  className="rounded-full bg-red-500/80 px-4 py-2 text-xs"
                >
                  Reject
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} />
            Select all on page
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => loadReports(Math.max(pagination.page - 1, 1))}
              className="rounded-full border border-white/20 px-4 py-2 text-xs"
              disabled={pagination.page <= 1}
            >
              Prev
            </button>
            {pageNumbers.map((page) => (
              <button
                key={page}
                onClick={() => loadReports(page)}
                className={`rounded-full px-4 py-2 text-xs ${
                  page === pagination.page ? "bg-white/20" : "border border-white/20"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => loadReports(Math.min(pagination.page + 1, pagination.pages))}
              className="rounded-full border border-white/20 px-4 py-2 text-xs"
              disabled={pagination.page >= pagination.pages}
            >
              Next
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default ManagerReports;
