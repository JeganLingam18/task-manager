// Today's date as "YYYY-MM-DD" (server's local time)
const todayString = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

// "2026-12-25" -> Date at UTC midnight (so the DB stores exactly that date)
const toDbDate = (dateString) => new Date(`${dateString}T00:00:00.000Z`);

// Date from DB -> "YYYY-MM-DD"
const toDateString = (date) => date.toISOString().slice(0, 10);

module.exports = { todayString, toDbDate, toDateString };