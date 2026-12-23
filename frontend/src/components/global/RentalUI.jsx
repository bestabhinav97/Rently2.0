export function PageHeader({ title, children, className = "" }) {
  return <div className="rent-heading">
    <h1 className={`page-title ${className}`}>{title}</h1>
    {children}
  </div>;
}

export function Action({ primary = false, className = "", ...props }) {
  return <button className={`${primary ? "primary-action" : "quiet-action"} ${className}`} {...props} />;
}

export function ListRow({ as: Element = "li", className = "", ...props }) {
  return <Element className={`list-row ${className}`} {...props} />;
}

export function Status({ value, children }) {
  const label = value ? value[0].toUpperCase() + value.slice(1) : "Unknown";
  return <span className="rent-status" data-status={value}>
    {children || label}
  </span>;
}

export function MonthlyLedger({ entries, getDate, children }) {
  const groups = new Map();
  for (const entry of entries) {
    const date = getDate(entry);
    const label = date ? new Date(date).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "Date unavailable";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(entry);
  }
  return Array.from(groups, ([month, payments]) => (
    <section key={month} className="ledger-month">
      <h2>{month}</h2>
      {payments.map(children)}
    </section>
  ));
}
