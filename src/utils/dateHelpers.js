import { isToday, isPast, parseISO, format, isTomorrow } from 'date-fns';

export function isDueToday(isoString) {
    if (!isoString) return false;
    return isToday(parseISO(isoString));
}

export function isOverdue(isoString) {
    if (!isoString) return false;
    const date = parseISO(isoString);
    return isPast(date) && !isToday(date);
}

export function formatDueDate(isoString) {
    if (!isoString) return null;
    const date = parseISO(isoString);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d, yyyy');
}
