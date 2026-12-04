export default function LedgerPagination({ pagination, onPage, loading }) {
  if (!pagination || !pagination.total) return null;
  return <nav className="ledger-pagination" aria-label="Results pagination"><p>{(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}</p><div><button className="action-secondary" disabled={loading || pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button className="action-secondary" disabled={loading || pagination.page >= pagination.pages} onClick={() => onPage(pagination.page + 1)}>Next</button></div></nav>;
}
