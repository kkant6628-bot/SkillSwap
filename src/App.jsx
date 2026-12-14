import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Navbar } from './components/Navbar.jsx';
import { DashboardSection } from './components/DashboardSection.jsx';
import { MarketplaceSection } from './components/MarketplaceSection.jsx';
import { WalletSection } from './components/WalletSection.jsx';
import { MySessionsSection } from './components/MySessionsSection.jsx';
import { MentorDeskSection } from './components/MentorDeskSection.jsx';
import {
  addSlotToOffer,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveLearnerBookings,
  getEffectiveNow,
  getMemberById,
  loadState,
  resetDemoState,
  saveState,
  submitReview,
  updateMemberRollNumber,
} from './utils/skillSwapEngine.js';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeSection, setActiveSection] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const showToast = useCallback((type, message) => {
    const id = Date.now();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4200);
  }, []);

  const activeMember =
    getMemberById(state, state.activeMemberId) || state.members[0];
  const effectiveNowMs = getEffectiveNow(state);

  const activeBookingCount = getActiveLearnerBookings(
    activeMember.id,
    state.bookings
  ).length;

  const mentorPendingCount = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'CONFIRMED'
  ).length;

  const handleSwitchMember = (memberId) => {
    const target = getMemberById(state, memberId);
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    if (target) {
      showToast('success', `Switched profile to ${target.name} (${target.credits} cr)`);
    }
  };

  const handleAdjustClock = (hours) => {
    setState((prev) => ({
      ...prev,
      clockOffsetMs: (prev.clockOffsetMs || 0) + hours * 60 * 60 * 1000,
    }));
    showToast('success', `Simulated clock moved forward by +${hours} hour(s).`);
  };

  const handleResetClock = () => {
    setState((prev) => ({ ...prev, clockOffsetMs: 0 }));
    showToast('success', 'App clock returned to live time.');
  };

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setActiveSection('dashboard');
    showToast('success', 'Demo data reset: 5 members with 10 credits each restored.');
  };

  const handleUpdateRollNumber = (rollNumber) => {
    const res = updateMemberRollNumber({
      state,
      memberId: activeMember.id,
      rollNumber,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleBookSlot = (offerId, slotId) => {
    const res = bookSession({
      state,
      offerId,
      slotId,
      learnerId: activeMember.id,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleCancelBooking = (bookingId) => {
    const res = cancelBooking({
      state,
      bookingId,
      actorId: activeMember.id,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleCompleteBooking = (bookingId) => {
    const res = completeBooking({
      state,
      bookingId,
      mentorId: activeMember.id,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleSubmitReview = (bookingId, rating, comment) => {
    const res = submitReview({
      state,
      bookingId,
      reviewerId: activeMember.id,
      rating,
      comment,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleCreateOffer = (payload) => {
    const res = createOffer({
      state,
      mentorId: activeMember.id,
      ...payload,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleAddSlotToOffer = (offerId, startTime) => {
    const res = addSlotToOffer({
      state,
      offerId,
      mentorId: activeMember.id,
      startTime,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  return (
    <div className="app-shell">
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        members={state.members}
        activeMember={activeMember}
        onSwitchMember={handleSwitchMember}
        activeBookingCount={activeBookingCount}
        mentorPendingCount={mentorPendingCount}
        clockOffsetMs={state.clockOffsetMs || 0}
        effectiveNowMs={effectiveNowMs}
        onAdjustClock={handleAdjustClock}
        onResetClock={handleResetClock}
        onResetDemo={handleResetDemo}
      />

      <main className="main-container">
        {activeSection === 'dashboard' && (
          <DashboardSection
            state={state}
            activeMember={activeMember}
            onNavigate={setActiveSection}
            onUpdateRollNumber={handleUpdateRollNumber}
          />
        )}

        {activeSection === 'marketplace' && (
          <MarketplaceSection
            state={state}
            activeMember={activeMember}
            effectiveNowMs={effectiveNowMs}
            onBookSlot={handleBookSlot}
          />
        )}

        {activeSection === 'wallet' && (
          <WalletSection state={state} activeMember={activeMember} />
        )}

        {activeSection === 'sessions' && (
          <MySessionsSection
            state={state}
            activeMember={activeMember}
            effectiveNowMs={effectiveNowMs}
            onCancelBooking={handleCancelBooking}
            onSubmitReview={handleSubmitReview}
            onNavigateMarketplace={() => setActiveSection('marketplace')}
          />
        )}

        {activeSection === 'mentor' && (
          <MentorDeskSection
            state={state}
            activeMember={activeMember}
            effectiveNowMs={effectiveNowMs}
            onCreateOffer={handleCreateOffer}
            onAddSlotToOffer={handleAddSlotToOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
