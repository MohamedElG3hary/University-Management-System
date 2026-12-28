import React from 'react';

export default function StatusBadge({ active, status }) {
  if (typeof status === 'string') {
    const upper = status.toUpperCase();
    const cls =
      upper === 'ENROLLED'
        ? 'blue'
        : upper === 'COMPLETED'
        ? 'green'
        : upper === 'DROPPED'
        ? 'red'
        : upper === 'ADMIN'
        ? 'purple'
        : upper === 'INSTRUCTOR'
        ? 'yellow'
        : upper === 'STUDENT'
        ? 'blue'
        : 'gray';
    return <span className={`badge ${cls}`}>{upper}</span>;
  }

  return active ? (
    <span className="badge green">
      <i className="fa-solid fa-circle-check" /> Active
    </span>
  ) : (
    <span className="badge red">
      <i className="fa-solid fa-circle-xmark" /> Inactive
    </span>
  );
}
