import React, { useState, useEffect } from 'react';
import {
  Coins,
  CalendarCheck,
  Award,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  IdCard,
  Sparkles,
} from 'lucide-react';
import { RatingStars } from './RatingStars.jsx';
import {
  MAX_ACTIVE_BOOKINGS,
  formatSlotRange,
  getActiveLearnerBookings,
  getMemberById,
  getMentorRatingStats,
  getOfferById,
  getOfferRatingStats,
} from '../utils/skillSwapEngine.js';

export function DashboardSection({
  state,
  activeMember,
  onNavigate,
  onUpdateRollNumber,
}) {
  const [rollInput, setRollInput] = useState(activeMember.rollNumber || '');
  const [rollSavedMsg, setRollSavedMsg] = useState('');

  useEffect(() => {
    setRollInput(activeMember.rollNumber || '');
    setRollSavedMsg('');
  }, [activeMember.id, activeMember.rollNumber]);

  const activeBookings = getActiveLearnerBookings(activeMember.id, state.bookings);
  const mentorSessions = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'COMPLETED'
  );
  const mentorRating = getMentorRatingStats(activeMember.id, state.offers, state.reviews);
  const escrowTotal = activeBookings.reduce((sum, b) => sum + b.credits, 0);

  const upcomingSessions = state.bookings
    .filter(
      (b) =>
        b.status === 'CONFIRMED' &&
        (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
    )
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    .slice(0, 4);

  const topOffers = [...state.offers]
    .filter((o) => o.mentorId !== activeMember.id)
    .sort((a, b) => {
      const ra = getOfferRatingStats(a.id, state.reviews);
      const rb = getOfferRatingStats(b.id, state.reviews);
      return rb.average - ra.average || rb.count - ra.count;
    })
    .slice(0, 3);

  const handleRollSubmit = (e) => {
    e.preventDefault();
    const res = onUpdateRollNumber(rollInput);
    if (res?.ok) {
      setRollSavedMsg('Saved to LocalStorage');
      setTimeout(() => setRollSavedMsg(''), 2500);
    }
  };

  return (
    <div className="section-stack">
      <section className="hero-banner">
        <div className="hero-left">
          <div className="hero-kicker">
            <Sparkles size={14} />
            <span>Peer-to-Peer Student Skill Exchange</span>
          </div>
          <h1 className="hero-title">SkillSwap – Teach one hour. Learn one hour.</h1>
          <p className="hero-subtitle">
            Trade 1-hour peer mentoring sessions across engineering, design, AI, and startup prep.
            Earn credits by teaching, spend credits to learn, and track every credit in escrow.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('marketplace')}
            >
              <span>Explore Marketplace</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('mentor')}
            >
              <span>Offer a Skill</span>
            </button>
          </div>
        </div>

        <form className="roll-card" onSubmit={handleRollSubmit}>
          <div className="roll-card-header">
            <IdCard size={18} />
            <div>
              <div className="roll-card-title">Student Identity</div>
              <div className="roll-card-sub">
                Signed in as <strong>{activeMember.name}</strong> ({activeMember.department})
              </div>
            </div>
          </div>

          <label htmlFor="landing-roll-number" className="field-label">
            Roll Number
          </label>
          <div className="roll-input-row">
            <input
              id="landing-roll-number"
              name="rollNumber"
              type="text"
              className="text-input mono-input"
              placeholder="e.g. SS-2026-101"
              value={rollInput}
              onChange={(e) => setRollInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Update
            </button>
          </div>
          <div className="roll-meta-row">
            <span className="muted-sm">Persisted locally per member</span>
            {rollSavedMsg && <span className="saved-pill">{rollSavedMsg}</span>}
          </div>
        </form>
      </section>

      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-icon purple">
            <Coins size={20} />
          </div>
          <div>
            <div className="kpi-label">Available Credits</div>
            <div className="kpi-value">{activeMember.credits} cr</div>
            <div className="kpi-sub">{escrowTotal} cr currently held in escrow</div>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-icon blue">
            <CalendarCheck size={20} />
          </div>
          <div>
            <div className="kpi-label">Active Bookings</div>
            <div className="kpi-value">
              {activeBookings.length} / {MAX_ACTIVE_BOOKINGS}
            </div>
            <div className="kpi-sub">Max {MAX_ACTIVE_BOOKINGS} active learner bookings</div>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-icon indigo">
            <BookOpen size={20} />
          </div>
          <div>
            <div className="kpi-label">Sessions Taught</div>
            <div className="kpi-value">{mentorSessions.length}</div>
            <div className="kpi-sub">
              {state.offers.filter((o) => o.mentorId === activeMember.id).length} active skill offers
            </div>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-icon amber">
            <Award size={20} />
          </div>
          <div>
            <div className="kpi-label">Mentor Rating</div>
            <div className="kpi-value">
              {mentorRating.count > 0 ? `${mentorRating.average.toFixed(1)} ★` : 'New'}
            </div>
            <div className="kpi-sub">
              {mentorRating.count} verified student review{mentorRating.count === 1 ? '' : 's'}
            </div>
          </div>
        </div>
      </section>

      <div className="dashboard-two-col">
        <section className="card panel">
          <div className="panel-header">
            <div>
              <h2>Upcoming Schedule</h2>
              <p className="muted-sm">Confirmed sessions as learner or mentor</p>
            </div>
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('sessions')}
            >
              Manage all →
            </button>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="empty-box">
              <p>No upcoming sessions scheduled for {activeMember.name} yet.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('marketplace')}
              >
                Book your first 1-hour session
              </button>
            </div>
          ) : (
            <div className="compact-list">
              {upcomingSessions.map((b) => {
                const offer = getOfferById(state, b.offerId);
                const isMentor = b.mentorId === activeMember.id;
                const peer = getMemberById(state, isMentor ? b.learnerId : b.mentorId);
                return (
                  <div key={b.id} className="compact-item">
                    <div>
                      <div className="compact-title">{offer?.title}</div>
                      <div className="compact-sub">
                        <span className={`role-tag ${isMentor ? 'mentor' : 'learner'}`}>
                          {isMentor ? 'Teaching' : 'Learning'}
                        </span>
                        <span>with {peer?.name}</span>
                        <span>·</span>
                        <span>{formatSlotRange(b.startTime, b.endTime)}</span>
                      </div>
                    </div>
                    <span className="mono-chip">{b.id}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card panel">
          <div className="panel-header">
            <div>
              <h2>Top Rated Peer Offers</h2>
              <p className="muted-sm">Curated 1-hour workshops from campus mentors</p>
            </div>
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('marketplace')}
            >
              Browse all {state.offers.length} →
            </button>
          </div>

          <div className="compact-list">
            {topOffers.map((offer) => {
              const mentor = getMemberById(state, offer.mentorId);
              const stats = getOfferRatingStats(offer.id, state.reviews);
              return (
                <div key={offer.id} className="compact-item">
                  <div>
                    <div className="compact-title">{offer.title}</div>
                    <div className="compact-sub">
                      <span>{mentor?.name}</span>
                      <span>·</span>
                      <span>{offer.category}</span>
                      <span>·</span>
                      <RatingStars value={stats.average} count={stats.count} size={13} />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate('marketplace')}
                  >
                    {offer.credits} cr
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card rules-strip">
        <div className="rules-title">
          <ShieldCheck size={18} />
          <strong>SkillSwap Fair-Play Rules</strong>
        </div>
        <div className="rules-grid">
          <div className="rule-item">
            <span className="rule-head">Escrow & Payout</span>
            <span>Credits are held on booking and transferred to the mentor only upon completion after start time.</span>
          </div>
          <div className="rule-item">
            <span className="rule-head">Cancellation Policy</span>
            <span>100% refund at least 2 hours before start; otherwise 50% rounded down. Cancelled slots reopen immediately.</span>
          </div>
          <div className="rule-item">
            <span className="rule-head">Booking Guardrails</span>
            <span>Blocks insufficient credits, own offers, occupied/past slots, overlaps, and &gt;3 active bookings.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
