export function statusToColor(status: string | null | undefined): string {
  switch ((status ?? '').trim().toLowerCase()) {
    case 'running':
      return '#22c55e';
    case 'stopped':
      return '#9ca3af';
    case 'fault':
      return '#ef4444';
    case 'degraded':
      return '#f59e0b';
    default:
      return '#cbd5e1';
  }
}
