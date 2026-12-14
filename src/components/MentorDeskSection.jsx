import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  CheckCircle2,
  Clock,
  CalendarPlus,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { CATEGORIES, LEVELS } from '../data/seedData.js';
import { RatingStars } from './RatingStars.jsx';
import {
  formatSlotRange,
  getMemberById,
  getOfferById,
  getOfferRatingStats,
  isSlotOccupied,
  isSlotPast,
  toLocalDateTimeInputValue,
} from '../utils/skillSwapEngine.js';

const HOUR_MS = 60 * 60 * 1000;

export function MentorDeskSection({
  state,
  activeMember,
  effectiveNowMs,
  onCreateOffer,
  onAddSlotToOffer,
  onCompleteBooking,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[1]);
  const [credits, setCredits] = useState(2);
  const [description, setDescription] = useState('');
  const [slotInputs, setSlotInputs] = useState(() => [
    toLocalDateTimeInputValue(effectiveNowMs + 3 * HOUR_MS),
    toLocalDateTimeInputValue(effectiveNowMs + 24 * HOUR_MS),
  ]);
  const [formFeedback, setFormFeedback] = useState(null);
  const [newSlotByOffer, setNewSlotByOffer] = useState({});
  const [bookingFeedback, setBookingFeedback] = useState({});

  useEffect(() => {
    setFormFeedback(null);
    setBookingFeedback({});
  }, [activeMember.id]);

  const myOffers = state.offers.filter((o) => o.mentorId === activeMember.id);
  const teachingBookings = state.bookings.filter((b) => b.mentorId === activeMember.id);

  const handleAddSlotField = () => {
    const lastMs = slotInputs.length
      ? new Date(slotInputs[slotInputs.length - 1]).getTime()
      : effectiveNowMs + 2 * HOUR_MS;
    const nextMs = (Number.isNaN(lastMs) ? effectiveNowMs : lastMs) + 24 * HOUR_MS;
    setSlotInputs((prev) => [...prev, toLocalDateTimeInputValue(nextMs)]);
  };

  const handleRemoveSlotField = (index) => {
    setSlotInputs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const res = onCreateOffer({
      title,
      category,
      level,
      credits,
      description,
      slotStartTimes: slotInputs,
    });
    if (res?.ok) {
      setTitle('');
      setDescription('');
      setCredits(2);
      setSlotInputs([
        toLocalDateTimeInputValue(effectiveNowMs + 3 * HOUR_MS),
        toLocalDateTimeInputValue(effectiveNowMs + 24 * HOUR_MS),
      ]);
      setFormFeedback({ type: 'success', text: res.message });
    } else if (res) {
      setFormFeedback({ type: 'error', text: res.message });
    }
  };

  const handleCompleteClick = (bookingId) => {
    const res = onCompleteBooking(bookingId);
    if (res) {
      setBookingFeedback((prev) => ({
        ...prev,
        [bookingId]: { type: res.ok ? 'success' : 'error', text: res.message },
      }));
    }
  };

  const handleAddOfferSlot = (offerId) => {
    const rawVal = newSlotByOffer[offerId];
    const res = onAddSlotToOffer(offerId, rawVal);
    if (res?.ok) {
      setNewSlotByOffer((prev) => ({ ...prev, [offerId]: '' }));
    }
  };

  return (
    <div className="section-stack">
      <div className="section-header">
        <div>
          <h1 className="page-title">Mentor Desk</h1>
          <p className="page-sub">
            Publish 1-hour skill offers, manage open slots, and complete started sessions to earn credits.
          </p>
        </div>
      </div>

      <div className="mentor-desk-grid">
        <section className="card panel">
          <div className="panel-header">
            <div className="panel-title-row">
              <PlusCircle size={18} />
              <div>
                <h2>Create Skill Offer</h2>
                <p className="muted-sm">Set a 1–5 credit price and future 1-hour slots</p>
              </div>
            </div>
          </div>

          <form className="offer-form" onSubmit={handleCreateSubmit}>
            <div className="form-field">
              <label htmlFor="offer-title" className="field-label">
                Session Title
              </label>
              <input
                id="offer-title"
                type="text"
                className="text-input"
                placeholder="e.g. TypeScript Generics & API Validation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="offer-category" className="field-label">
                  Category
                </label>
                <select
                  id="offer-category"
                  className="text-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="offer-level" className="field-label">
                  Level
                </label>
                <select
                  id="offer-level"
                  className="text-input"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="offer-credits" className="field-label">
                  Credits (1–5)
                </label>
                <select
                  id="offer-credits"
                  className="text-input"
                  value={credits}
                  onChange={(e) => setCredits(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      {c} credit{c > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="offer-desc" className="field-label">
                What learners will walk away with
              </label>
              <textarea
                id="offer-desc"
                rows={3}
                className="text-input"
                placeholder="Describe the hands-on walkthrough, prerequisites, and outcome..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <div className="slot-builder-head">
                <span className="field-label">1-Hour Future Time Slots</span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={handleAddSlotField}
                >
                  + Add Slot
                </button>
              </div>
              <div className="slot-builder-list">
                {slotInputs.map((val, idx) => (
                  <div key={idx} className="slot-input-row">
                    <input
                      type="datetime-local"
                      className="text-input"
                      aria-label={`Slot ${idx + 1} start time`}
                      value={val}
                      onChange={(e) => {
                        const next = [...slotInputs];
                        next[idx] = e.target.value;
                        setSlotInputs(next);
                      }}
                      required
                    />
                    {slotInputs.length > 1 && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Remove slot"
                        onClick={() => handleRemoveSlotField(idx)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {formFeedback && (
              <div className={`inline-alert ${formFeedback.type}`}>
                {formFeedback.type === 'error' ? (
                  <AlertCircle size={15} />
                ) : (
                  <CheckCircle2 size={15} />
                )}
                <span>{formFeedback.text}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary full-width">
              Publish Skill Offer
            </button>
          </form>
        </section>

        <section className="card panel">
          <div className="panel-header">
            <div className="panel-title-row">
              <Clock size={18} />
              <div>
                <h2>Teaching Bookings Queue</h2>
                <p className="muted-sm">
                  Complete sessions only after their start time to receive credits
                </p>
              </div>
            </div>
          </div>

          {teachingBookings.length === 0 ? (
            <div className="empty-box">
              No learners have booked {activeMember.name}&apos;s offers yet. Switch to another
              member to book one of your slots, then return here!
            </div>
          ) : (
            <div className="compact-list">
              {teachingBookings.map((booking) => {
                const offer = getOfferById(state, booking.offerId);
                const learner = getMemberById(state, booking.learnerId);
                const hasStarted = effectiveNowMs >= new Date(booking.startTime).getTime();
                const feedback = bookingFeedback[booking.id];

                return (
                  <div key={booking.id} className="mentor-booking-card">
                    <div className="session-top-row">
                      <div className="session-id-group">
                        <span className="mono-chip">{booking.id}</span>
                        <span className={`status-pill status-${booking.status.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </div>
                      <span className="credit-cost-tag">+{booking.credits} cr</span>
                    </div>

                    <div className="compact-title">{offer?.title}</div>
                    <div className="compact-sub">
                      <span>
                        Learner: <strong>{learner?.name}</strong> ({learner?.rollNumber})
                      </span>
                      <span>·</span>
                      <span>{formatSlotRange(booking.startTime, booking.endTime)}</span>
                    </div>

                    {booking.status === 'CONFIRMED' && (
                      <div className="mentor-complete-row">
                        <span className="muted-sm">
                          {hasStarted
                            ? 'Session start time reached — ready to complete'
                            : 'Locked until scheduled start time'}
                        </span>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            hasStarted ? 'btn-primary' : 'btn-muted'
                          }`}
                          onClick={() => handleCompleteClick(booking.id)}
                        >
                          <CheckCircle2 size={15} />
                          <span>
                            {hasStarted
                              ? `Complete & Claim +${booking.credits} cr`
                              : 'Not Started Yet'}
                          </span>
                        </button>
                      </div>
                    )}

                    {feedback && (
                      <div className={`inline-alert ${feedback.type}`}>
                        {feedback.type === 'error' ? (
                          <AlertCircle size={15} />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}
                        <span>{feedback.text}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card panel">
        <div className="panel-header">
          <div>
            <h2>My Published Offers ({myOffers.length})</h2>
            <p className="muted-sm">Track ratings and add new open 1-hour slots</p>
          </div>
        </div>

        {myOffers.length === 0 ? (
          <div className="empty-box">You haven&apos;t created any offers yet.</div>
        ) : (
          <div className="my-offers-grid">
            {myOffers.map((offer) => {
              const stats = getOfferRatingStats(offer.id, state.reviews);
              const draftSlot =
                newSlotByOffer[offer.id] ??
                toLocalDateTimeInputValue(effectiveNowMs + 6 * HOUR_MS);

              return (
                <article key={offer.id} className="my-offer-box">
                  <div className="offer-card-top">
                    <div className="badge-row">
                      <span className="badge badge-category">{offer.category}</span>
                      <span className={`badge badge-level level-${offer.level.toLowerCase()}`}>
                        {offer.level}
                      </span>
                    </div>
                    <span className="credit-cost-tag">{offer.credits} cr</span>
                  </div>

                  <div className="my-offer-title-row">
                    <h3>{offer.title}</h3>
                    <RatingStars value={stats.average} count={stats.count} />
                  </div>

                  <div className="slot-status-list">
                    {offer.slots.map((slot) => {
                      const activeBooking = state.bookings.find(
                        (b) => b.slotId === slot.id && b.status === 'CONFIRMED'
                      );
                      const completedBooking = state.bookings.find(
                        (b) => b.slotId === slot.id && b.status === 'COMPLETED'
                      );
                      const past = isSlotPast(slot, effectiveNowMs);
                      const occupied = isSlotOccupied(slot.id, state.bookings);
                      const learner = activeBooking
                        ? getMemberById(state, activeBooking.learnerId)
                        : completedBooking
                        ? getMemberById(state, completedBooking.learnerId)
                        : null;

                      return (
                        <div key={slot.id} className="slot-mini-row">
                          <span>{formatSlotRange(slot.startTime, slot.endTime)}</span>
                          <span className={`mini-state ${occupied ? 'busy' : past ? 'past' : 'open'}`}>
                            {activeBooking
                              ? `Booked (${learner?.name.split(' ')[0]})`
                              : completedBooking
                              ? `Completed (${learner?.name.split(' ')[0]})`
                              : past
                              ? 'Past'
                              : 'Open'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="add-slot-inline">
                    <input
                      type="datetime-local"
                      className="text-input"
                      aria-label={`New slot for ${offer.title}`}
                      value={draftSlot}
                      onChange={(e) =>
                        setNewSlotByOffer((prev) => ({
                          ...prev,
                          [offer.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleAddOfferSlot(offer.id)}
                    >
                      <CalendarPlus size={14} />
                      <span>Add Slot</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
