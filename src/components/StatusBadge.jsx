import React from 'react'
import { ORDER_STATUSES } from '../lib/store'

const COLOR_MAP = {
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  blue: 'bg-sky-100 text-sky-800 border-sky-200',
  purple: 'bg-violet-100 text-violet-800 border-violet-200',
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rose: 'bg-rose-100 text-rose-800 border-rose-200',
}

export function StatusBadge({ status }) {
  const info =
    ORDER_STATUSES.find((s) => s.key === status) || ORDER_STATUSES[0]
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        COLOR_MAP[info.color] || COLOR_MAP.amber
      }`}
    >
      {info.label}
    </span>
  )
}
