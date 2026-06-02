import { format, parseISO, startOfDay, subDays, eachDayOfInterval, isToday, differenceInCalendarDays } from 'date-fns'

export const todayKey = () => format(new Date(), 'yyyy-MM-dd')

export const formatDisplay = (dateStr) => {
  const d = parseISO(dateStr)
  return format(d, 'EEEE, MMMM d')
}

export const formatShort = (dateStr) => {
  const d = parseISO(dateStr)
  return format(d, 'MMM d')
}

export const getDayOfWeek = (dateStr) => {
  const d = dateStr ? parseISO(dateStr) : new Date()
  return format(d, 'EEEE').toLowerCase()
}

export const getLastNDays = (n) => {
  const end = startOfDay(new Date())
  const start = subDays(end, n - 1)
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'))
}

export const isDateToday = (dateStr) => isToday(parseISO(dateStr))

export const daysSince = (dateStr) => {
  if (!dateStr) return 0
  return differenceInCalendarDays(new Date(), parseISO(dateStr))
}

export const weeksInPhase = (phaseStartDate) => {
  if (!phaseStartDate) return 0
  const days = daysSince(phaseStartDate)
  return Math.floor(days / 7) + 1
}
