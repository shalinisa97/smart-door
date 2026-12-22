import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CalendarEvent } from '../types';

const TYPE_STYLE: Record<CalendarEvent['type'], string> = {
  Visitor: 'bg-cyan-500/20 text-cyan-300',
  Delivery: 'bg-amber-500/20 text-amber-300',
  Maintenance: 'bg-violet-500/20 text-violet-300',
  Schedule: 'bg-blue-500/20 text-blue-300',
  'Guest Pass': 'bg-emerald-500/20 text-emerald-300',
};

export const CalendarModule: React.FC = () => {
  const { activeEvents, addCalendarEvent, deleteCalendarEvent } = useApp();
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    person: '',
    time: '10:00',
    type: 'Visitor' as CalendarEvent['type'],
    notes: '',
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = useMemo(() => {
    const arr: (string | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      arr.push(`${year}-${mm}-${dd}`);
    }
    return arr;
  }, [year, month, firstDay, daysInMonth]);

  const upcoming = [...activeEvents].sort((a, b) => a.date.localeCompare(b.date));
  const dayEvents = activeEvents.filter((e) => e.date === selectedDate);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Month Grid */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[var(--color-accent)]" />
              <h2 className="font-display text-lg font-bold">
                {cursor.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month - 1, 1))}
                className="btn-ghost rounded-lg p-1.5"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month + 1, 1))}
                className="btn-ghost rounded-lg p-1.5"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Schedule
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold uppercase text-[var(--text-muted)]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {cells.map((iso, idx) => {
              if (!iso) return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
              const count = activeEvents.filter((e) => e.date === iso).length;
              const isSelected = iso === selectedDate;
              const isToday = iso === new Date().toISOString().split('T')[0];
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`flex h-14 flex-col items-center justify-between rounded-xl border p-2 text-xs transition sm:h-16 ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : isToday
                        ? 'border-blue-400/50 bg-blue-500/10'
                        : 'border-white/5 bg-white/5 hover:border-cyan-400/30'
                  }`}
                >
                  <span className="font-semibold">{Number(iso.split('-')[2])}</span>
                  {count > 0 && (
                    <span className="rounded-full bg-cyan-400/25 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                      {count} evt
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date + Upcoming */}
        <div className="space-y-5 lg:col-span-4">
          <div className="glass-card rounded-3xl p-5">
            <h3 className="font-display text-base font-semibold">Events on {selectedDate}</h3>
            <div className="mt-3 space-y-2.5">
              {dayEvents.length === 0 ? (
                <p className="py-4 text-xs text-[var(--text-muted)]">No activities scheduled for this date.</p>
              ) : (
                dayEvents.map((ev) => (
                  <div key={ev.id} className="rounded-2xl bg-white/5 p-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold">{ev.title}</span>
                      <button
                        type="button"
                        onClick={() => deleteCalendarEvent(ev.id)}
                        className="text-rose-300 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">
                      {ev.person} · {ev.time}
                    </p>
                    <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${TYPE_STYLE[ev.type]}`}>
                      {ev.type}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <h3 className="font-display text-base font-semibold">Upcoming Visits &amp; Schedules</h3>
            <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto">
              {upcoming.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 p-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{ev.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {ev.date} · {ev.time}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${TYPE_STYLE[ev.type]}`}>
                    {ev.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!form.title.trim()) return;
              addCalendarEvent({
                title: form.title.trim(),
                person: form.person.trim() || 'Home Owner',
                date: selectedDate,
                time: form.time,
                type: form.type,
                notes: form.notes,
              });
              setForm({ title: '', person: '', time: '10:00', type: 'Visitor', notes: '' });
              setModalOpen(false);
            }}
            className="glass-strong relative z-10 w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Schedule on {selectedDate}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., HVAC Service Visit"
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Person</label>
                <input
                  value={form.person}
                  onChange={(e) => setForm({ ...form, person: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Time</label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Category</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as CalendarEvent['type'] })}
                className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {['Visitor', 'Delivery', 'Maintenance', 'Schedule', 'Guest Pass'].map((t) => (
                  <option key={t} value={t} className="bg-[#071426] text-white">
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost rounded-xl px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="btn-primary rounded-xl px-5 py-2 text-xs font-semibold">
                Add Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
