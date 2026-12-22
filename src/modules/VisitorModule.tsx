import React, { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  LogIn,
  LogOut,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Visitor, VisitorStatus } from '../types';
import { makeAvatarDataUrl } from '../data/seedData';
import { ConfirmModal } from '../components/ConfirmModal';

const STATUS_BADGE: Record<VisitorStatus, string> = {
  Pending: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  Approved: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
  Rejected: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
  'Checked In': 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  'Checked Out': 'bg-blue-500/20 text-blue-300 border-blue-400/30',
  Blocked: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
};

const PAGE_SIZE = 5;

export const VisitorModule: React.FC = () => {
  const { activeVisitors, addVisitor, updateVisitor, deleteVisitor } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [pageIdx, setPageIdx] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Visitor | null>(null);
  const [viewing, setViewing] = useState<Visitor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Visitor | null>(null);

  const emptyForm = {
    name: '',
    phone: '',
    email: '',
    purpose: '',
    expectedDate: new Date().toISOString().split('T')[0],
    expectedTime: '14:00',
    photo: '',
    notes: '',
    status: 'Pending' as VisitorStatus,
  };
  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeVisitors.filter((v) => {
      const matchStatus = statusFilter === 'All' || v.status === statusFilter;
      const matchQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.phone.toLowerCase().includes(q) ||
        v.purpose.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [activeVisitors, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((pageIdx - 1) * PAGE_SIZE, pageIdx * PAGE_SIZE);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (v: Visitor) => {
    setEditing(v);
    setForm({
      name: v.name,
      phone: v.phone,
      email: v.email,
      purpose: v.purpose,
      expectedDate: v.expectedDate,
      expectedTime: v.expectedTime,
      photo: v.photo,
      notes: v.notes,
      status: v.status,
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, photo: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const initials = form.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    const photo = form.photo || makeAvatarDataUrl(initials || 'VS', '#176BFF', '#00D9FF');
    if (editing) {
      updateVisitor(editing.id, { ...form, photo });
    } else {
      addVisitor({ ...form, photo });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="glass-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPageIdx(1);
              }}
              placeholder="Search name, phone, or purpose..."
              className="input-field w-full rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPageIdx(1);
            }}
            className="input-field rounded-xl px-3.5 py-2.5 text-xs font-semibold sm:text-sm"
          >
            {['All', 'Pending', 'Approved', 'Checked In', 'Checked Out', 'Rejected', 'Blocked'].map((s) => (
              <option key={s} value={s} className="bg-[#071426] text-white">
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold sm:text-sm"
        >
          <Plus className="h-4 w-4" /> Add Visitor
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs sm:text-sm">
            <thead className="border-b border-white/10 bg-white/5 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3.5">Visitor</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Purpose</th>
                <th className="px-4 py-3.5">Expected</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-[var(--text-muted)]">
                    No visitors matched your filters.
                  </td>
                </tr>
              ) : (
                paginated.map((v) => (
                  <tr key={v.id} className="transition hover:bg-white/5">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={v.photo} alt={v.name} className="h-10 w-10 rounded-xl object-cover" />
                        <div>
                          <p className="font-semibold">{v.name}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">{v.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--text-muted)]">{v.phone}</td>
                    <td className="px-4 py-3.5 text-xs">{v.purpose}</td>
                    <td className="px-4 py-3.5 text-xs text-[var(--text-muted)]">
                      {v.expectedDate} · {v.expectedTime}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[v.status]}`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {v.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateVisitor(v.id, { status: 'Approved' })}
                              className="rounded-lg bg-emerald-500/15 p-1.5 text-emerald-300 hover:bg-emerald-500/25"
                              title="Approve"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateVisitor(v.id, { status: 'Rejected' })}
                              className="rounded-lg bg-slate-500/15 p-1.5 text-slate-300 hover:bg-slate-500/25"
                              title="Reject"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        {v.status === 'Approved' && (
                          <button
                            type="button"
                            onClick={() => updateVisitor(v.id, { status: 'Checked In', checkInTime: new Date().toISOString() })}
                            className="rounded-lg bg-cyan-500/15 p-1.5 text-cyan-300 hover:bg-cyan-500/25"
                            title="Check In"
                          >
                            <LogIn className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {v.status === 'Checked In' && (
                          <button
                            type="button"
                            onClick={() => updateVisitor(v.id, { status: 'Checked Out', checkOutTime: new Date().toISOString() })}
                            className="rounded-lg bg-blue-500/15 p-1.5 text-blue-300 hover:bg-blue-500/25"
                            title="Check Out"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {v.status !== 'Blocked' && (
                          <button
                            type="button"
                            onClick={() => updateVisitor(v.id, { status: 'Blocked' })}
                            className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                            title="Block Visitor"
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewing(v)}
                          className="rounded-lg bg-white/5 p-1.5 text-[var(--text-muted)] hover:text-[var(--color-accent)]"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          className="rounded-lg bg-white/5 p-1.5 text-[var(--text-muted)] hover:text-white"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(v)}
                          className="rounded-lg bg-white/5 p-1.5 text-[var(--text-muted)] hover:text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-[var(--text-muted)]">
          <span>
            Showing {paginated.length} of {filtered.length} visitors
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageIdx <= 1}
              onClick={() => setPageIdx((p) => Math.max(1, p - 1))}
              className="btn-ghost rounded-lg p-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-semibold text-[var(--text-main)]">
              {pageIdx} / {totalPages}
            </span>
            <button
              type="button"
              disabled={pageIdx >= totalPages}
              onClick={() => setPageIdx((p) => Math.min(totalPages, p + 1))}
              className="btn-ghost rounded-lg p-1.5 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleSave}
            className="glass-strong relative z-10 max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editing ? 'Edit Visitor' : 'Register New Visitor'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Visitor Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Contact Number *</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Purpose of Visit *</label>
                <input
                  required
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  placeholder="Meeting, Delivery, Family..."
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Expected Date</label>
                <input
                  type="date"
                  value={form.expectedDate}
                  onChange={(e) => setForm({ ...form, expectedDate: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Expected Time</label>
                <input
                  type="time"
                  value={form.expectedTime}
                  onChange={(e) => setForm({ ...form, expectedTime: e.target.value })}
                  className="input-field mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Visitor Photo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="input-field mt-1 w-full rounded-xl px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1 file:text-xs file:text-cyan-300"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">Notes</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="input-field mt-1 w-full resize-none rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost rounded-xl px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="btn-primary rounded-xl px-6 py-2 text-xs font-semibold">
                {editing ? 'Save Changes' : 'Add Visitor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Visitor Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setViewing(null)} />
          <div className="glass-strong relative z-10 w-full max-w-md rounded-3xl p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img src={viewing.photo} alt={viewing.name} className="h-14 w-14 rounded-2xl object-cover" />
                <div>
                  <h3 className="font-display text-lg font-bold">{viewing.name}</h3>
                  <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[viewing.status]}`}>
                    {viewing.status}
                  </span>
                </div>
              </div>
              <button type="button" onClick={() => setViewing(null)} className="rounded-lg p-1 hover:bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-2.5 text-xs">
              <p><span className="text-[var(--text-muted)]">Phone:</span> {viewing.phone}</p>
              <p><span className="text-[var(--text-muted)]">Email:</span> {viewing.email || '—'}</p>
              <p><span className="text-[var(--text-muted)]">Purpose:</span> {viewing.purpose}</p>
              <p><span className="text-[var(--text-muted)]">Expected:</span> {viewing.expectedDate} at {viewing.expectedTime}</p>
              {viewing.checkInTime && <p><span className="text-[var(--text-muted)]">Check-In:</span> {new Date(viewing.checkInTime).toLocaleString()}</p>}
              {viewing.checkOutTime && <p><span className="text-[var(--text-muted)]">Check-Out:</span> {new Date(viewing.checkOutTime).toLocaleString()}</p>}
              <p className="rounded-xl bg-white/5 p-3 text-[var(--text-muted)]">{viewing.notes || 'No extra notes.'}</p>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete Visitor Record?"
        message={`Are you sure you want to delete ${deleteTarget?.name || 'this visitor'} from the directory?`}
        confirmLabel="Delete"
        onConfirm={() => deleteTarget && deleteVisitor(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
