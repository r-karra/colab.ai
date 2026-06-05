import { formatDistanceToNow as dateFnsFormatDistanceToNow } from 'date-fns';

export function getPostDateValue(createdAt: any): Date | null {
  if (!createdAt) return null;
  if (typeof createdAt === 'number') return new Date(createdAt);
  if (typeof createdAt === 'string') {
    const parsed = Date.parse(createdAt);
    return isNaN(parsed) ? null : new Date(parsed);
  }
  if (typeof createdAt === 'object') {
    // Check if it is a Firestore Timestamp
    if (typeof createdAt.toDate === 'function') {
      try {
        return createdAt.toDate();
      } catch (e) {
        // Safe fallback
      }
    }
    if (typeof createdAt.seconds === 'number') {
      return new Date(createdAt.seconds * 1000);
    }
    if (createdAt instanceof Date) {
      return createdAt;
    }
  }
  return null;
}

export function safeFormatDistanceToNow(createdAt: any, options?: { addSuffix?: boolean }): string {
  const date = getPostDateValue(createdAt);
  if (!date) return '';
  try {
    return dateFnsFormatDistanceToNow(date, options);
  } catch (error) {
    console.error('Failed to format distance to now:', error, createdAt);
    return '';
  }
}
