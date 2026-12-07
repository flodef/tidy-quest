"use client";

import { IconCalendar, IconChevronDown } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import type { AgendaEvent } from "@/lib/db";

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MONTHS = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];

const navBtn =
  "p-1 min-w-6 min-h-6 flex items-center justify-center text-[var(--gold)] hover:bg-[var(--shadow)] transition-colors cursor-pointer";

export function sameLocalDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * Calendrier de filtrage des prophéties : navigation libre (passé et futur —
 * contrairement au CalendarPicker des formulaires, pas de `min`). Un carré
 * marque les jours avec au moins un événement : rubis si un événement non
 * fait y est déjà passé, or sinon. Cliquer un jour filtre la liste du
 * panneau ; recliquer le jour sélectionné lève le filtre.
 */
export default function AgendaCalendar({
  events,
  selected,
  onSelect,
  now,
}: {
  events: AgendaEvent[];
  /** Jour filtré (null = pas de filtre). */
  selected: Date | null;
  /** null = lever le filtre. */
  onSelect: (d: Date | null) => void;
  now: number;
}) {
  const [year, setYear] = useState(() => (selected ?? new Date(now)).getFullYear());
  const [month, setMonth] = useState(() => (selected ?? new Date(now)).getMonth());

  // Jours marqués, clé locale AAAA-M-J → true si au moins un événement non
  // fait dont l'échéance est déjà passée ce jour-là (carré rubis au lieu d'or).
  const marks = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const ev of events) {
      const d = new Date(ev.due_at);
      const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const past = !ev.done && +d < now;
      map.set(k, (map.get(k) ?? false) || past);
    }
    return map;
  }, [events, now]);

  const monthDelta = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m > 11) { m = 0; y++; } else if (m < 0) { m = 11; y--; }
    setMonth(m);
    setYear(y);
  };

  const days: React.ReactNode[] = [];
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // lundi = 0
  for (let i = 0; i < startOffset; i++) days.push(<div key={`e${i}`} />);
  const today = new Date(now);
  for (let day = 1; day <= new Date(year, month + 1, 0).getDate(); day++) {
    const dayDate = new Date(year, month, day);
    const isSel = !!selected && sameLocalDay(dayDate, selected);
    const isToday = sameLocalDay(dayDate, today);
    const mark = marks.get(`${year}-${month}-${day}`);
    days.push(
      <button
        key={day}
        type="button"
        title={mark !== undefined ? "Filtrer sur ce jour" : undefined}
        onClick={() => onSelect(isSel ? null : dayDate)}
        className={`relative min-h-8 text-base border-2 transition-colors cursor-pointer ${
          isSel
            ? "bg-[var(--gold)] text-[var(--shadow)] border-[var(--gold-bright)]"
            : isToday
              ? "border-[var(--gold)]/50 hover:bg-[var(--shadow)]"
              : "border-transparent hover:border-[var(--gold)] hover:bg-[var(--shadow)]"
        }`}
      >
        {day}
        {mark !== undefined && (
          <span
            className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 ${
              isSel ? "bg-[var(--shadow)]" : mark ? "bg-[var(--ruby)]" : "bg-[var(--gold)]"
            }`}
          />
        )}
      </button>,
    );
  }

  return (
    <div className="bg-[var(--shadow)] border border-[#3a5a2a] p-2">
      {/* Navigation mois / aujourd'hui / année */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => monthDelta(-1)} aria-label="Mois précédent" className={navBtn}>
            <IconChevronDown size={16} className="rotate-90" />
          </button>
          <span className="font-pixel text-[8px] w-12 text-center text-[var(--gold-bright)]">{MONTHS[month]}</span>
          <button type="button" onClick={() => monthDelta(1)} aria-label="Mois suivant" className={navBtn}>
            <IconChevronDown size={16} className="-rotate-90" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            const t = new Date(now);
            setMonth(t.getMonth());
            setYear(t.getFullYear());
          }}
          className={navBtn}
          aria-label="Revenir au mois courant"
          title="Revenir au mois courant"
        >
          <IconCalendar size={20} />
        </button>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setYear(year - 1)} aria-label="Année précédente" className={navBtn}>
            <IconChevronDown size={16} className="rotate-90" />
          </button>
          <span className="font-pixel text-[8px] text-center text-[var(--gold-bright)]">{year}</span>
          <button type="button" onClick={() => setYear(year + 1)} aria-label="Année suivante" className={navBtn}>
            <IconChevronDown size={16} className="-rotate-90" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((d) => (
          <div key={d} className="font-pixel text-[6px] opacity-50 text-center py-1">{d}</div>
        ))}
        {days}
      </div>
    </div>
  );
}
