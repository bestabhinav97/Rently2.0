// utils/rentHelpers.js
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function classifyRent(rents) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const overdue = [];
  const dueNow = [];
  const upcoming = [];
  const paid = [];

  rents.forEach((r) => {
    if (r.status === "paid") {
      paid.push(r);
      return;
    }
    const due = new Date(r.dueDate);
    const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    if (dueDay < today) {
      overdue.push(r);
    } else if (dueDay <= sevenDaysFromNow) {
      dueNow.push(r);
    } else {
      upcoming.push(r);
    }
  });

  upcoming.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  overdue.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return { overdue, dueNow, upcoming, paid };
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
