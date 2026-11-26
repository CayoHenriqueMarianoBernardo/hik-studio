import { TZ_OFFSET, minutesToHHMM, toDateKey } from "./utils";

export type Rule = { weekday: number; startMinute: number; endMinute: number };

export type AgendaConfig = {
  meetingMinutes: number;
  minNoticeHours: number;
  maxDaysAhead: number;
};

export type DaySlots = { date: string; slots: string[] };

/** Dia da semana (0 = domingo) de uma data "AAAA-MM-DD". */
export function weekdayOf(dateKey: string) {
  return new Date(`${dateKey}T12:00:00${TZ_OFFSET}`).getUTCDay();
}

export function slotStart(dateKey: string, minute: number) {
  return new Date(`${dateKey}T${minutesToHHMM(minute)}:00${TZ_OFFSET}`);
}

/**
 * Horários livres por dia, em ISO, no horário de Brasília.
 * Função pura para poder ser testada sem banco.
 */
export function buildSlots(
  rules: Rule[],
  blocked: Set<string>,
  taken: { start: number; end: number }[],
  cfg: AgendaConfig,
  now = new Date(),
): DaySlots[] {
  const step = Math.max(10, cfg.meetingMinutes);
  const earliest = now.getTime() + cfg.minNoticeHours * 36e5;
  const days: DaySlots[] = [];
  const todayKey = toDateKey(now);

  for (let i = 0; i <= cfg.maxDaysAhead; i++) {
    const date = toDateKey(new Date(new Date(`${todayKey}T12:00:00${TZ_OFFSET}`).getTime() + i * 864e5));
    if (blocked.has(date)) continue;
    const wd = weekdayOf(date);
    const starts = new Set<number>();
    for (const r of rules) {
      if (r.weekday !== wd) continue;
      for (let m = r.startMinute; m + step <= r.endMinute; m += step) starts.add(m);
    }
    const slots = [...starts]
      .sort((a, b) => a - b)
      .map((m) => slotStart(date, m))
      .filter((d) => {
        const a = d.getTime();
        const b = a + step * 6e4;
        return a >= earliest && !taken.some((t) => a < t.end && b > t.start);
      })
      .map((d) => d.toISOString());
    if (slots.length) days.push({ date, slots });
  }
  return days;
}
