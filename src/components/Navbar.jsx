import React from 'react';
import {
  LayoutDashboard,
  Store,
  Wallet,
  CalendarCheck,
  GraduationCap,
  Clock,
  RotateCcw,
  Coins,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
];

export function Navbar({
  activeSection,
  onSelectSection,
  members,
  activeMember,
  onSwitchMember,
  activeBookingCount,
  mentorPendingCount,
  clockOffsetMs,
  effectiveNowMs,
  onAdjustClock,
  onResetClock,
  onResetDemo,
}) {
  const offsetHours = Math.round(clockOffsetMs / (60 * 60 * 1000));
  const simTimeLabel = new Date(effectiveNowMs).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group" onClick={() => onSelectSection('dashboard')} role="button" tabIndex={0}>
          <div className="brand-mark">SS</div>
          <div>
            <div className="brand-name">SkillSwap</div>
            <div className="brand-tag">Teach one hour. Learn one hour.</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const badge =
              item.id === 'sessions' && activeBookingCount > 0
                ? activeBookingCount
                : item.id === 'mentor' && mentorPendingCount > 0
                ? mentorPendingCount
                : null;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${isActive ? 'active' : ''}`}
                onClick={() => onSelectSection(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {badge !== null && <span className="nav-badge">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="topbar-controls">
          <div className="credit-pill" title="Available credits">
            <Coins size={15} />
            <span>{activeMember.credits} cr</span>
          </div>

          <div className="member-switcher">
            <span
              className="avatar-dot"
              style={{ backgroundColor: activeMember.avatarColor }}
              aria-hidden="true"
            >
              {activeMember.initials}
            </span>
            <select
              aria-label="Switch demo member"
              value={activeMember.id}
              onChange={(e) => onSwitchMember(e.target.value)}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.credits} cr · {m.rollNumber})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="utility-strip">
        <div className="utility-strip-inner">
          <div className="sim-clock">
            <Clock size={14} />
            <span>
              App Clock: <strong>{simTimeLabel}</strong>
              {offsetHours !== 0 && (
                <em className="offset-tag"> ({offsetHours > 0 ? `+${offsetHours}h` : `${offsetHours}h`} simulated)</em>
              )}
            </span>
            <div className="sim-clock-actions">
              <button type="button" className="chip-btn" onClick={() => onAdjustClock(1)}>
                +1h
              </button>
              <button type="button" className="chip-btn" onClick={() => onAdjustClock(3)}>
                +3h
              </button>
              {offsetHours !== 0 && (
                <button type="button" className="chip-btn ghost" onClick={onResetClock}>
                  Live
                </button>
              )}
            </div>
          </div>

          <button type="button" className="reset-demo-btn" onClick={onResetDemo}>
            <RotateCcw size={13} />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </header>
  );
}
