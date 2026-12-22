import React, { useRef, useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Msg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

const PROMPTS = [
  'What is my current door status?',
  'Summarize visitor history',
  'Show active guest passes',
  'Any unread security alerts?',
  'Give me security recommendations',
  'How is Vacation Mode configured?',
];

export const AssistantModule: React.FC = () => {
  const {
    activeProperty,
    activeDoors,
    activeVisitors,
    activePasses,
    activeAlerts,
    securityScore,
    state,
  } = useApp();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 'init',
      sender: 'bot',
      text: `Hello! I'm your local SMART DOOR Security Assistant for ${activeProperty.name}. Ask me about door status, visitors, guest passes, alerts, account settings, or safety tips—no external AI API required.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  const generateReply = (q: string): string => {
    const low = q.toLowerCase();
    if (low.includes('door') || low.includes('lock') || low.includes('status')) {
      const summary = activeDoors
        .map((d) => `• ${d.name}: ${d.open ? 'OPEN' : d.locked ? 'LOCKED' : 'UNLOCKED'} (Auto-lock: ${d.autoLockEnabled ? `${d.autoLockSeconds}s` : 'Off'}, Battery: ${d.batteryPercent}%)`)
        .join('\n');
      return `Current status for ${activeProperty.name} (${activeProperty.securityMode} mode):\n${summary}`;
    }
    if (low.includes('visitor')) {
      const checkedIn = activeVisitors.filter((v) => v.status === 'Checked In').length;
      const pending = activeVisitors.filter((v) => v.status === 'Pending').length;
      const blocked = activeVisitors.filter((v) => v.status === 'Blocked').length;
      return `Visitor snapshot: ${activeVisitors.length} total records.\n• Checked In: ${checkedIn}\n• Pending Approval: ${pending}\n• Blocked: ${blocked}\nOpen Visitor Management to approve, check in, or block entries.`;
    }
    if (low.includes('pass') || low.includes('qr') || low.includes('guest')) {
      const active = activePasses.filter((p) => p.status === 'Active');
      if (!active.length) return 'There are currently no active digital guest passes. Head to Digital Guest Pass to generate one with a QR code.';
      return `You have ${active.length} active guest pass(es):\n${active
        .map((p) => `• ${p.guestName} (${p.guestId}) — ${p.type}, expires ${new Date(p.expiresAt).toLocaleString()}`)
        .join('\n')}`;
    }
    if (low.includes('alert') || low.includes('threat') || low.includes('incident')) {
      const unread = activeAlerts.filter((a) => !a.read).length;
      const crit = activeAlerts.filter((a) => !a.resolved && a.severity === 'Critical').length;
      return `Alert Centre status: ${activeAlerts.length} total alerts, ${unread} unread, and ${crit} unresolved critical incident(s). Current Security Score is ${securityScore}%.`;
    }
    if (low.includes('vacation') || low.includes('travel') || low.includes('away')) {
      return state.vacation.enabled
        ? `Vacation Mode is currently ACTIVE (${state.vacation.startDate} to ${state.vacation.endDate}). Guest pass restriction is ${state.vacation.restrictGuestPasses ? 'ON' : 'OFF'}.`
        : `Vacation Mode is currently OFF. You can enable it under Vacation Mode to restrict guest passes and set maximum motion sensitivity.`;
    }
    if (low.includes('recommend') || low.includes('tip') || low.includes('score') || low.includes('setting')) {
      const unlocked = activeDoors.filter((d) => !d.locked || d.open);
      const tips = [];
      if (unlocked.length) tips.push(`Lock ${unlocked.map((d) => d.name).join(', ')} immediately.`);
      if (!state.vacation.enabled) tips.push('Keep Auto-Lock timers at 30 seconds or less on entry doors.');
      tips.push('Use One-Time QR passes for parcel deliveries instead of static codes.');
      tips.push('Review unresolved Critical alerts to boost your Security Score above 95%.');
      return `Security Score: ${securityScore}%. Top recommendations:\n${tips.map((t) => `• ${t}`).join('\n')}`;
    }
    if (low.includes('account') || low.includes('profile') || low.includes('password')) {
      return 'Account & profile settings can be updated under My Profile. Remember: SMART DOOR uses client-side LocalStorage demo authentication—no real credentials leave your browser.';
    }
    return `I understand you asked about "${q}". Try asking about your door status, visitor history, active guest passes, security alerts, Vacation Mode, account settings, or safety recommendations!`;
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Msg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed, time: now };
    const botMsg: Msg = { id: `b-${Date.now() + 1}`, sender: 'bot', text: generateReply(trimmed), time: now };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
    window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Chat Console */}
      <div className="glass-strong flex h-[580px] flex-col overflow-hidden rounded-3xl lg:col-span-8">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#176BFF] to-[#00D9FF] text-white shadow-glow">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold">Smart Security Assistant</h2>
              <p className="text-[11px] text-emerald-400">Online · Local Rule Engine (No API Key Required)</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-3 py-1 text-[10px] font-semibold text-cyan-300">
            <Sparkles className="h-3 w-3" /> Live State Aware
          </span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m) => (
            <div key={m.id} className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  m.sender === 'bot' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-blue-600 text-white'
                }`}
              >
                {m.sender === 'bot' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                  m.sender === 'bot'
                    ? 'border border-white/10 bg-white/5 text-[var(--text-main)]'
                    : 'bg-gradient-to-r from-[#176BFF] to-[#00D9FF] text-white'
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
                <p className={`mt-1.5 text-[10px] ${m.sender === 'bot' ? 'text-[var(--text-muted)]' : 'text-white/75'}`}>
                  {m.time}
                </p>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-2 border-t border-white/10 p-4"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about door status, visitors, guest passes, or alerts..."
            className="input-field flex-1 rounded-xl px-4 py-2.5 text-sm"
          />
          <button type="submit" className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold">
            <Send className="h-4 w-4" /> Send
          </button>
        </form>
      </div>

      {/* Quick Questions Sidebar */}
      <div className="glass-card h-fit rounded-3xl p-5 lg:col-span-4">
        <h3 className="font-display text-base font-semibold">Suggested Queries</h3>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Click any prompt to query live dashboard telemetry.</p>
        <div className="mt-4 space-y-2.5">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => send(p)}
              className="btn-ghost w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-medium"
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
