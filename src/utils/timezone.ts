// Timezone utility functions for handling time conversions

export const getUserTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

export const convertTimeToTimezone = (time: string, date: string, fromTimezone: string, toTimezone: string): string => {
  // Create a date object in the source timezone
  const dateTime = new Date(`${date}T${time}:00`);
  
  // Format in the target timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: toTimezone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit'
  });
  
  return formatter.format(dateTime);
};

export const formatTimeWithTimezone = (time: string, date: string, timezone: string): string => {
  const dateTime = new Date(`${date}T${time}:00`);
  
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
  
  return formatter.format(dateTime);
};

export const getTimezoneAbbreviation = (timezone: string): string => {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'short'
  });
  
  const parts = formatter.formatToParts(now);
  const timeZonePart = parts.find(part => part.type === 'timeZoneName');
  return timeZonePart?.value || timezone;
};

export const convertAvailabilityToUserTimezone = (
  availability: Array<{ day_of_week: string; start_time: string; end_time: string }>,
  userTimezone: string,
  tutorTimezone: string
) => {
  // Convert tutor's availability times to user's timezone
  return availability.map(slot => ({
    ...slot,
    start_time: convertTimeToTimezone(slot.start_time, '2024-01-01', tutorTimezone, userTimezone),
    end_time: convertTimeToTimezone(slot.end_time, '2024-01-01', tutorTimezone, userTimezone)
  }));
}