export function normalizeDeviceId(id: string | null | undefined): string {
  return (id ?? '').trim().toUpperCase();
}
