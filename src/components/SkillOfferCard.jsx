import React, { useState, useEffect } from 'react';
import { Calendar, Coins, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { RatingStars } from './RatingStars.jsx';
import {
  formatSlotRange,
  getOfferRatingStats,
  isSlotOccupied,
  isSlotPast,
  slotsOverlap,
  getMemberConfirmedSchedule,
} from '../utils/skillSwapEngine.js';

export function SkillOfferCard({
  offer,
  mentor,
  activeMember,
  bookings,
  reviews,
  effectiveNowMs,
  onBookSlot,
}) {
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [localFeedback, setLocalFeedback] = useState(null);

  const isOwnOffer = offer.mentorId === activeMember.id;
  const ratingStats = getOfferRatingStats(offer.id, reviews);
  const memberSchedule = getMemberConfirmedSchedule(activeMember.id, bookings);

  // Pick a sensible default slot when offer/member changes
  useEffect(() => {
    const firstAvailable = offer.slots.find(
      (s) => !isSlotOccupied(s.id, bookings) && !isSlotPast(s, effectiveNowMs)
    );
    setSelectedSlotId(firstAvailable?.id || offer.slots[0]?.id || null);
    setLocalFeedback(null);
  }, [offer.id, activeMember.id]);

  const handleBookClick = () => {
    if (!selectedSlotId) {
      setLocalFeedback({ type: 'error', text: 'Please select a time slot first.' });
      return;
    }
    const result = onBookSlot(offer.id, selectedSlotId);
    if (result) {
      setLocalFeedback({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      });
    }
  };

  const getSlotStatus = (slot) => {
    if (isSlotOccupied(slot.id, bookings)) return 'occupied';
    if (isSlotPast(slot, effectiveNowMs)) return 'past';
    const hasConflict = memberSchedule.some((b) =>
      slotsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime)
    );
    if (hasConflict) return 'conflict';
    return 'available';
  };

  return (
    <article className={`card offer-card ${isOwnOffer ? 'own-offer' : ''}`}>
      <div className="offer-card-top">
        <div className="badge-row">
          <span className="badge badge-category">{offer.category}</span>
          <span className={`badge badge-level level-${offer.level.toLowerCase()}`}>
            {offer.level}
          </span>
          {isOwnOffer && <span className="badge badge-own">Your Offer</span>}
        </div>
        <div className="credit-cost-tag">
          <Coins size={14} />
          <span>{offer.credits} cr / hr</span>
        </div>
      </div>

      <h3 className="offer-title">{offer.title}</h3>
      <p className="offer-desc">{offer.description}</p>

      <div className="mentor-row">
        <div className="mentor-info">
          <span
            className="avatar-dot sm"
            style={{ backgroundColor: mentor?.avatarColor || '#4f46e5' }}
          >
            {mentor?.initials || '??'}
          </span>
          <div>
            <div className="mentor-name">{mentor?.name || 'Mentor'}</div>
            <div className="mentor-meta">
              {mentor?.department} · {mentor?.rollNumber}
            </div>
          </div>
        </div>
        <RatingStars value={ratingStats.average} count={ratingStats.count} />
      </div>

      <div className="slots-block">
        <div className="slots-header">
          <Calendar size={14} />
          <span>Available 1-Hour Slots</span>
        </div>
        <div className="slot-list">
          {offer.slots.map((slot) => {
            const status = getSlotStatus(slot);
            const isSelected = selectedSlotId === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                className={`slot-pill status-${status} ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedSlotId(slot.id);
                  setLocalFeedback(null);
                }}
              >
                <span className="slot-time">{formatSlotRange(slot.startTime, slot.endTime)}</span>
                <span className="slot-state">
                  {status === 'available' && 'Open'}
                  {status === 'occupied' && 'Booked'}
                  {status === 'past' && 'Past'}
                  {status === 'conflict' && 'Overlap'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {localFeedback && (
        <div className={`inline-alert ${localFeedback.type}`}>
          {localFeedback.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
          <span>{localFeedback.text}</span>
        </div>
      )}

      <div className="offer-card-footer">
        <button
          type="button"
          className={`btn ${isOwnOffer ? 'btn-muted' : 'btn-primary'} full-width`}
          onClick={handleBookClick}
        >
          {isOwnOffer ? (
            <>
              <Lock size={15} />
              <span>Own Offer (Blocked)</span>
            </>
          ) : (
            <span>Book 1h Session ({offer.credits} cr)</span>
          )}
        </button>
      </div>
    </article>
  );
}
