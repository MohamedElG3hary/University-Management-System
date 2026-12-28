import React from 'react';

export default function Pagination({
  page,
  totalPages,
  totalElements,
  size,
  onPageChange,
  alwaysShow = false,
}) {
  if (!alwaysShow && totalPages <= 1 && !totalElements) return null;

  const start = totalElements === 0 ? 0 : page * size + 1;
  const end = Math.min((page + 1) * size, totalElements);

  const pages = [];
  for (let i = 0; i < totalPages; i++) {
    pages.push(i);
  }

  return (
    <div className="pagination-footer">
      <span className="showing-text">
        Showing {start} to {end} of {totalElements} results
      </span>
      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
          >
            &lt;
          </button>
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              className={`page-btn ${p === page ? 'active' : ''}`}
              onClick={() => onPageChange(p)}
            >
              {p + 1}
            </button>
          ))}
          <button
            type="button"
            className="page-btn"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
          >
            &gt;
          </button>
        </div>
      )}
    </div>
  );
}
