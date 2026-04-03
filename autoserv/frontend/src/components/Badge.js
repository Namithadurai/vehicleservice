import React from 'react';
import { statusBadgeClass, payBadgeClass } from '../utils/helpers';

export function StatusBadge({ status }) {
  return <span className={`badge ${statusBadgeClass(status)}`}>{status}</span>;
}

export function PayBadge({ status }) {
  return <span className={`badge ${payBadgeClass(status)}`}>{status}</span>;
}

export function Badge({ label, color = 'gray' }) {
  return <span className={`badge badge-${color}`}>{label}</span>;
}
