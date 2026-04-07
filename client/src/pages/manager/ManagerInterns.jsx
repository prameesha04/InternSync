import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";

const ManagerInterns = () => {
  const [interns, setInterns] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/users/interns");
      setInterns(data);
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Interns</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {interns.map((intern) => (
          <GlassCard key={intern._id}>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-white/10"></div>
              <div>
                <p className="font-semibold">{intern.name}</p>
                <p className="text-xs text-white/60">{intern.email}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-6 text-xs text-white/60">
              <span>Streak: {intern.streak} weeks</span>
              <span>Score: {intern.performanceScore}</span>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default ManagerInterns;
