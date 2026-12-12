export function mergeHistory(records, demoRecords) {
  const recorded = new Set(records.map(record => `${record.date}-${record.id}`));
  return [...records.map(record => ({
    ...record,
    status: 'taken',
    scheduledAt: record.scheduledAt || record.at
  })), ...demoRecords.filter(record => !recorded.has(`${record.date}-${record.id}`))].sort((a, b) => Date.parse(b.scheduledAt) - Date.parse(a.scheduledAt));
}
export function filterHistory(records, days, medicineId = null, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return records.filter(record => {
    const time = Date.parse(record.scheduledAt || record.at);
    return time >= start.getTime() && time <= end.getTime() && (!medicineId || record.id === medicineId);
  });
}
