import { dateKey } from '../utils/dates.js';
export function generateDemoRecords(now = new Date()) {
  const result = [];
  const doses = [['acetaminofen', 8], ['omeprazol', 14], ['losartan', 20]];
  for (let day = 1; day <= 35; day++) {
    doses.forEach(([id, hour], index) => {
      const date = new Date(now);
      date.setDate(date.getDate() - day);
      date.setHours(hour, 0, 0, 0);
      const missed = (day + index * 3) % 11 === 0;
      const at = new Date(date);
      at.setMinutes((day + index) % 6 === 0 ? 25 : 3);
      result.push({
        id,
        date: dateKey(date),
        scheduledAt: date.toISOString(),
        at: missed ? null : at.toISOString(),
        status: missed ? 'missed' : 'taken',
        demo: true
      });
    });
  }
  return result;
}
