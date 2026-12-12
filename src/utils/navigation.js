export function readHistoryDays() {
  const value = Number(new URLSearchParams(window.location.search).get('periodo'));
  return [7, 14, 30].includes(value) ? value : 7;
}
