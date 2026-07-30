export function getOrCreateDeviceId(): string {
  const key = "tf_device_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `d_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function saveAssignment(roomId: string, card: unknown): void {
  localStorage.setItem(
    `tf_assignment_${roomId.toUpperCase()}`,
    JSON.stringify(card)
  );
  localStorage.setItem("tf_last_game_id", roomId.toUpperCase());
}

export function loadAssignment(roomId: string): unknown | null {
  const raw = localStorage.getItem(`tf_assignment_${roomId.toUpperCase()}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
