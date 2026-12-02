import React from 'react'
import { ORDER_STATUSES } from '../lib/store'

const COLOR_MAP = {
  amber: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  blue: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
  purple: 'bg-violet-400/15 text-violet-300 border-violet-400/30',
  emerald: 'bg-lime-400/15 text-lime-300 border-lime-400/35',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
}

export function StatusBadge({ status }) {
  const info =
    ORDER_STATUSES.find((s) => s.key === status) || ORDER_STATUSES[0]
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
        COLOR_MAP[info.color] || COLOR_MAP.amber
      }`}
    >
      {info.label}
    </span>
  )
}
