export const calculatePerformanceScore = ({ completedGoals = 0, approvedReports = 0, streak = 0 }) => {
  return completedGoals * 5 + approvedReports * 3 + streak * 2;
};
