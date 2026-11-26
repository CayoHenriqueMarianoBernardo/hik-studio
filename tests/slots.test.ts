import { describe, expect, it } from "vitest";
import { buildSlots, weekdayOf } from "@/lib/slots";

// quarta-feira, 25/11/2026, 08:00 em Brasília
const now = new Date("2026-11-25T08:00:00-03:00");
const cfg = { meetingMinutes: 30, minNoticeHours: 2, maxDaysAhead: 7 };
const rules = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, startMinute: 9 * 60, endMinute: 11 * 60 }));

describe("buildSlots", () => {
  it("calcula o dia da semana em Brasília", () => {
    expect(weekdayOf("2026-11-25")).toBe(3);
    expect(weekdayOf("2026-11-29")).toBe(0);
  });

  it("respeita antecedência mínima, fim de semana e duração", () => {
    const days = buildSlots(rules, new Set(), [], cfg, now);
    expect(days[0].date).toBe("2026-11-25");
    // 09:00 e 09:30 caem antes das 10:00 (2h de antecedência)
    expect(days[0].slots).toEqual(["2026-11-25T13:00:00.000Z", "2026-11-25T13:30:00.000Z"]);
    expect(days.map((d) => d.date)).not.toContain("2026-11-28");
    expect(days.map((d) => d.date)).not.toContain("2026-11-29");
    expect(days[1].slots).toHaveLength(4);
  });

  it("pula dias bloqueados e horários ocupados (inclusive sobreposição parcial)", () => {
    const taken = [{ start: Date.parse("2026-11-26T09:15:00-03:00"), end: Date.parse("2026-11-26T09:45:00-03:00") }];
    const days = buildSlots(rules, new Set(["2026-11-27"]), taken, cfg, now);
    const thu = days.find((d) => d.date === "2026-11-26")!;
    // 09:00–09:30 e 09:30–10:00 se sobrepõem a 09:15–09:45; sobram 10:00 e 10:30
    expect(thu.slots).toEqual(["2026-11-26T13:00:00.000Z", "2026-11-26T13:30:00.000Z"]);
    expect(days.map((d) => d.date)).not.toContain("2026-11-27");
  });
});
