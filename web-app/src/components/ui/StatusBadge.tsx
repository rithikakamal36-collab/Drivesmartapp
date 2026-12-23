import type { BookingStatus } from '../../types'

interface StatusBadgeProps {
  status: BookingStatus | string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.toLowerCase()

  const styles =
    normalized === 'upcoming' || normalized === 'confirmed' || normalized === 'online'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : normalized === 'cancelled' || normalized === 'offline'
        ? 'bg-red-50 text-red-700 border-red-200'
        : normalized === 'completed'
          ? 'bg-blue-50 text-blue-700 border-blue-200'
          : 'bg-slate-100 text-slate-600 border-slate-200'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${styles}`}
    >
      {status}
    </span>
  )
}
