const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const addCalendarMonths = (isoDate, months) => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const targetMonth = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0)).getUTCDate();
  targetMonth.setUTCDate(Math.min(day, lastDay));
  return targetMonth.toISOString().slice(0, 10);
};

// Preserve calendar-year birthdays for schedules expressed as whole years
// (for example, 624 weeks = 12 years) instead of moving them earlier by
// treating every year as exactly 52 weeks.
const addRecommendedAgeWeeks = (isoDate, weeks) => {
  if (weeks >= 104 && weeks % 52 === 0) {
    const date = new Date(`${isoDate}T00:00:00.000Z`);
    date.setUTCFullYear(date.getUTCFullYear() + weeks / 52);
    return date.toISOString().slice(0, 10);
  }
  return addDays(isoDate, weeks * 7);
};

const addDoseInterval = (isoDate, days) => (
  days === 180 ? addCalendarMonths(isoDate, 6) : addDays(isoDate, days)
);

module.exports = { addCalendarMonths, addRecommendedAgeWeeks, addDoseInterval };
