export function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return 'DS'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return ''
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getHourFromSlotString(timeText: string): number {
  if (timeText.includes('9:00 AM')) return 9
  if (timeText.includes('10:00 AM')) return 10
  if (timeText.includes('11:00 AM')) return 11
  if (timeText.includes('1:00 PM')) return 13
  if (timeText.includes('2:00 PM')) return 14
  if (timeText.includes('3:00 PM')) return 15
  if (timeText.includes('4:00 PM')) return 16
  if (timeText.includes('5:00 PM')) return 17
  return 0
}

export function isSlotPastForDate(dateIso: string, slot: string): boolean {
  const todayIso = getTodayIso()
  if (dateIso !== todayIso) return false
  const currentHour = new Date().getHours()
  return getHourFromSlotString(slot) <= currentHour
}
