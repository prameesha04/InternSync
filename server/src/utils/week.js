export const getISOWeek = (date = new Date()) => {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const diff = target - firstThursday;
  const week = 1 + Math.round(diff / (7 * 24 * 3600 * 1000));
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
};

export const previousWeek = (weekStr) => {
  const [yearPart, weekPart] = weekStr.split("-W");
  const year = Number(yearPart);
  const week = Number(weekPart);
  if (week > 1) {
    return `${year}-W${String(week - 1).padStart(2, "0")}`;
  }
  return `${year - 1}-W52`;
};

export const getPreviousWeeks = (count, fromWeek = getISOWeek()) => {
  const weeks = [];
  let cursor = fromWeek;
  for (let i = 0; i < count; i += 1) {
    weeks.unshift(cursor);
    cursor = previousWeek(cursor);
  }
  return weeks;
};
