import React, { useState } from 'react';
import { Calendar, XCircle, CheckCircle2, MessageSquare } from 'lucide-react';
import { RatingStars } from './RatingStars.jsx';
import {
  MAX_ACTIVE_BOOKINGS,
  calculateCancellationRefund,
  formatSlotRange,
  getActiveLearnerBookings,
  getMemberById,
  getOfferById,
} from '../utils/skillSwapEngine.js';

export function MySessionsSection({
  state,
  activeMember,
  effectiveNowMs,
  onCancelBooking,
  onSubmitReview,
  onNavigateMarketplace,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [draftRatings, setDraftRatings] = useState({});
  const [draftComments, setDraftComments] = useState({});

  const learnerBookings = state.bookings.filter((b) => b.learnerId === activeMember.id);
  const activeCount = getActiveLearnerBookings(activeMember.id, state.bookings).length;

  const filteredBookings = learnerBookings.filter((b) =>
    statusFilter === 'ALL' ? true : b.status === statusFilter
  );

  const handleReviewSubmit = (e, bookingId) => {
    e.preventDefault();
    const rating = draftRatings[bookingId] || 0;
    const comment = draftComments[bookingId] || '';
    const res = onSubmitReview(bookingId, rating, comment);
    if (res?.ok) {
      setDraftRatings((prev) => ({ ...prev, [bookingId]: 0 }));
      setDraftComments((prev) => ({ ...prev, [bookingId]: '' }));
    }
  };

  return (
    <div className="section-stack">
      <div className="section-header">
        <div>
          <h1 className="page-title">My Learning Sessions</h1>
          <p className="page-sub">
            Manage booked sessions, view cancellation refunds, and rate completed mentorship.
          </p>
        </div>
        <div className="limit-pill">
          Active Bookings: <strong>{activeCount} / {MAX_ACTIVE_BOOKINGS}</strong>
        </div>
      </div>

      <div className="segmented-control">
        {['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            type="button"
            className={statusFilter === st ? 'active' : ''}
            onClick={() => setStatusFilter(st)}
          >
            {st === 'ALL'
              ? `All (${learnerBookings.length})`
              : `${st.charAt(0) + st.slice(1).toLowerCase()} (${
                  learnerBookings.filter((b) => b.status === st).length
                })`}
          </button>
        ))}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="card empty-box">
          <p>No sessions in this view for {activeMember.name}.</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onNavigateMarketplace}
          >
            Browse Skill Marketplace
          </button>
        </div>
      ) : (
        <div className="sessions-list">
          {filteredBookings.map((booking) => {
            const offer = getOfferById(state, booking.offerId);
            const mentor = getMemberById(state, booking.mentorId);
            const existingReview = state.reviews.find((r) => r.bookingId === booking.id);
            const refundPreview =
              booking.status === 'CONFIRMED'
                ? calculateCancellationRefund(booking, effectiveNowMs)
                : null;
            const draftStars = draftRatings[booking.id] || 0;

            return (
              <article key={booking.id} className="card session-card">
                <div className="session-card-main">
                  <div className="session-top-row">
                    <div className="session-id-group">
                      <span className="mono-chip">{booking.id}</span>
                      <span className={`status-pill status-${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </div>
                    <span className="credit-cost-tag">{booking.credits} cr</span>
                  </div>

                  <h3 className="session-title">{offer?.title || 'Skill Session'}</h3>

                  <div className="session-meta-row">
                    <span>
                      Mentor: <strong>{mentor?.name}</strong> ({mentor?.rollNumber})
                    </span>
                    <span>·</span>
                    <span className="inline-icon-text">
                      <Calendar size={14} />
                      {formatSlotRange(booking.startTime, booking.endTime)}
                    </span>
                  </div>
                </div>

                {booking.status === 'CONFIRMED' && refundPreview && (
                  <div className="session-action-bar">
                    <div className="policy-hint">
                      <span>
                        Cancel now:{' '}
                        <strong>
                          {refundPreview.refund} cr ({refundPreview.percentage}% refund
                          {refundPreview.tier === 'PARTIAL_50' ? ', rounded down' : ''})
                        </strong>
                        {refundPreview.tier === 'FULL_100'
                          ? ' · ≥2h before start'
                          : ' · <2h before start'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => onCancelBooking(booking.id)}
                    >
                      <XCircle size={15} />
                      <span>Cancel & Release Slot</span>
                    </button>
                  </div>
                )}

                {booking.status === 'CANCELLED' && (
                  <div className="session-note muted-sm">
                    Cancelled on{' '}
                    {new Date(booking.cancelledAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · Refunded <strong>{booking.refundAmount} cr</strong> (
                    {booking.refundTier === 'FULL_100' ? '100% policy' : '50% rounded down'}).
                    Slot released.
                  </div>
                )}

                {booking.status === 'COMPLETED' && (
                  <div className="review-box">
                    {existingReview ? (
                      <div className="submitted-review">
                        <div className="submitted-review-top">
                          <span className="inline-icon-text text-green">
                            <CheckCircle2 size={15} />
                            <strong>Review Submitted</strong>
                          </span>
                          <RatingStars value={existingReview.rating} count={null} />
                        </div>
                        {existingReview.comment && (
                          <p className="review-quote">“{existingReview.comment}”</p>
                        )}
                      </div>
                    ) : (
                      <form
                        className="review-form"
                        onSubmit={(e) => handleReviewSubmit(e, booking.id)}
                      >
                        <div className="review-form-header">
                          <MessageSquare size={15} />
                          <span>Leave your 1–5 star review for {mentor?.name}</span>
                        </div>
                        <RatingStars
                          interactive
                          value={draftStars}
                          onChange={(stars) =>
                            setDraftRatings((prev) => ({ ...prev, [booking.id]: stars }))
                          }
                        />
                        <div className="review-input-row">
                          <input
                            type="text"
                            className="text-input"
                            placeholder="Share one takeaway from this 1-hour session (optional)..."
                            value={draftComments[booking.id] || ''}
                            onChange={(e) =>
                              setDraftComments((prev) => ({
                                ...prev,
                                [booking.id]: e.target.value,
                              }))
                            }
                          />
                          <button type="submit" className="btn btn-primary btn-sm">
                            Submit Review
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
