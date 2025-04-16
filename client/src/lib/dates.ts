import { format, addDays } from 'date-fns';

export function getWeekDays(startDate: Date) {
  const weekDays = [];
  // Monday to Friday (5 days)
  for (let i = 0; i < 5; i++) {
    const date = addDays(startDate, i);
    weekDays.push({
      date,
      dayName: format(date, 'EEE'), // Mon, Tue, etc.
      dayNumber: format(date, 'd'), // 1, 2, etc.
      dateStr: format(date, 'yyyy-MM-dd')
    });
  }
  return weekDays;
}

export function getBusinessHours() {
  return {
    start: '09:00',
    end: '17:00'
  };
}
