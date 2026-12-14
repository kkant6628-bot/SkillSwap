import { createSeedState } from '../data/seedData.js';

export const STORAGE_KEY = 'skillswap_app_state_v1';
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const ONE_HOUR_MS = 60 * 60 * 1000;

export function getEffectiveNow(state) {
  return Date.now() + (state?.clockOffsetMs || 0);
}

export function loadState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) {
    return createSeedState();
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createSeedState();
      storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.offers)) {
      const fresh = createSeedState();
      storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return {
      version: 1,
      activeMemberId: parsed.activeMemberId || parsed.members[0]?.id || 'mem-1',
      clockOffsetMs: Number(parsed.clockOffsetMs) || 0,
      members: parsed.members,
      offers: parsed.offers,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    };
  } catch {
    const fresh = createSeedState();
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage quota errors
    }
    return fresh;
  }
}

export function saveState(state, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetDemoState(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  const fresh = createSeedState();
  saveState(fresh, storage);
  return fresh;
}

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function getOfferById(state, offerId) {
  return state.offers.find((o) => o.id === offerId) || null;
}

export function getOfferRatingStats(offerId, reviews) {
  const offerReviews = reviews.filter((r) => r.offerId === offerId);
  const count = offerReviews.length;
  if (count === 0) {
    return { average: 0, count: 0 };
  }
  const sum = offerReviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Number((sum / count).toFixed(2)),
    count,
  };
}

export function getMentorRatingStats(mentorId, offers, reviews) {
  const mentorOfferIds = new Set(offers.filter((o) => o.mentorId === mentorId).map((o) => o.id));
  const mentorReviews = reviews.filter((r) => mentorOfferIds.has(r.offerId));
  if (mentorReviews.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = mentorReviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    average: Number((sum / mentorReviews.length).toFixed(2)),
    count: mentorReviews.length,
  };
}

export function isSlotOccupied(slotId, bookings) {
  return bookings.some(
    (b) => b.slotId === slotId && (b.status === 'CONFIRMED' || b.status === 'COMPLETED')
  );
}

export function isSlotPast(slot, nowMs) {
  return new Date(slot.startTime).getTime() <= nowMs;
}

export function slotsOverlap(startA, endA, startB, endB) {
  const a0 = new Date(startA).getTime();
  const a1 = new Date(endA).getTime();
  const b0 = new Date(startB).getTime();
  const b1 = new Date(endB).getTime();
  return a0 < b1 && b0 < a1;
}

export function getActiveLearnerBookings(memberId, bookings) {
  return bookings.filter((b) => b.learnerId === memberId && b.status === 'CONFIRMED');
}

export function getMemberConfirmedSchedule(memberId, bookings) {
  return bookings.filter(
    (b) => b.status === 'CONFIRMED' && (b.learnerId === memberId || b.mentorId === memberId)
  );
}

export function generateUniqueBookingId(bookings) {
  const existing = new Set(bookings.map((b) => b.id));
  let counter = 1001 + bookings.length;
  while (existing.has(`BK-${counter}`)) {
    counter += 1;
  }
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  const candidate = `BK-${counter}-${suffix}`;
  if (!existing.has(candidate)) return candidate;
  return `BK-${Date.now().toString(36).toUpperCase()}`;
}

export function validateBooking({ state, offerId, slotId, learnerId }) {
  const nowMs = getEffectiveNow(state);
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { ok: false, code: 'NO_MEMBER', reason: 'Selected student profile was not found.' };
  }

  const offer = getOfferById(state, offerId);
  if (!offer) {
    return { ok: false, code: 'NO_OFFER', reason: 'Skill offer was not found.' };
  }

  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      code: 'OWN_OFFER',
      reason: 'You cannot book your own skill offer.',
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, code: 'NO_SLOT', reason: 'Selected time slot was not found.' };
  }

  if (isSlotOccupied(slot.id, state.bookings)) {
    return {
      ok: false,
      code: 'SLOT_OCCUPIED',
      reason: 'This time slot is already occupied by another booking.',
    };
  }

  if (isSlotPast(slot, nowMs)) {
    return {
      ok: false,
      code: 'PAST_SLOT',
      reason: 'Cannot book a time slot that has already started or passed.',
    };
  }

  const activeBookings = getActiveLearnerBookings(learnerId, state.bookings);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      code: 'MAX_BOOKINGS',
      reason: `Booking limit reached: you can have at most ${MAX_ACTIVE_BOOKINGS} active bookings at once.`,
    };
  }

  if (learner.credits < offer.credits) {
    return {
      ok: false,
      code: 'INSUFFICIENT_CREDITS',
      reason: `Insufficient credits: this session requires ${offer.credits} credit(s), but you have ${learner.credits}.`,
    };
  }

  const schedule = getMemberConfirmedSchedule(learnerId, state.bookings);
  const conflict = schedule.find((b) =>
    slotsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime)
  );
  if (conflict) {
    const conflictOffer = getOfferById(state, conflict.offerId);
    return {
      ok: false,
      code: 'OVERLAPPING_SESSION',
      reason: `Time conflict: overlaps with your confirmed session "${conflictOffer?.title || conflict.id}".`,
    };
  }

  return { ok: true, offer, slot, learner };
}

export function bookSession({ state, offerId, slotId, learnerId }) {
  const check = validateBooking({ state, offerId, slotId, learnerId });
  if (!check.ok) {
    return { ok: false, state, message: check.reason, code: check.code };
  }

  const { offer, slot, learner } = check;
  const nowIso = new Date(getEffectiveNow(state)).toISOString();
  const bookingId = generateUniqueBookingId(state.bookings);
  const txKey = `book:${bookingId}`;

  // Guard against duplicate transaction keys or double slot booking
  if (
    state.transactions.some((tx) => tx.txKey === txKey) ||
    isSlotOccupied(slot.id, state.bookings)
  ) {
    return {
      ok: false,
      state,
      message: 'Duplicate booking prevented: this slot was already processed.',
      code: 'DUPLICATE_TX',
    };
  }

  const nextBalance = learner.credits - offer.credits;
  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    mentorId: offer.mentorId,
    learnerId: learner.id,
    credits: offer.credits,
    startTime: slot.startTime,
    endTime: slot.endTime,
    status: 'CONFIRMED',
    createdAt: nowIso,
    cancelledAt: null,
    completedAt: null,
    refundAmount: null,
    refundTier: null,
  };

  const newTx = {
    id: `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    txKey,
    memberId: learner.id,
    type: 'BOOKING_HOLD',
    amount: -offer.credits,
    balanceAfter: nextBalance,
    relatedBookingId: bookingId,
    description: `Escrow hold for "${offer.title}" (${bookingId})`,
    timestamp: nowIso,
  };

  const nextState = {
    ...state,
    members: state.members.map((m) =>
      m.id === learner.id ? { ...m, credits: nextBalance } : m
    ),
    bookings: [newBooking, ...state.bookings],
    transactions: [newTx, ...state.transactions],
  };

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    message: `Booked "${offer.title}" (${bookingId}). ${offer.credits} credit(s) held in escrow.`,
  };
}

export function calculateCancellationRefund(booking, nowMs) {
  const startMs = new Date(booking.startTime).getTime();
  const msBeforeStart = startMs - nowMs;
  if (msBeforeStart >= TWO_HOURS_MS) {
    return {
      refund: booking.credits,
      percentage: 100,
      tier: 'FULL_100',
      msBeforeStart,
    };
  }
  return {
    refund: Math.floor(booking.credits * 0.5),
    percentage: 50,
    tier: 'PARTIAL_50',
    msBeforeStart,
  };
}

export function cancelBooking({ state, bookingId, actorId }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking not found.' };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, state, message: 'Only the learner who booked can cancel this session.' };
  }
  if (booking.status !== 'CONFIRMED') {
    return {
      ok: false,
      state,
      message: `Cannot cancel: booking is already ${booking.status.toLowerCase()}.`,
    };
  }

  const txKey = `cancel:${bookingId}`;
  if (state.transactions.some((tx) => tx.txKey === txKey)) {
    return { ok: false, state, message: 'Duplicate cancellation refund prevented.' };
  }

  const nowMs = getEffectiveNow(state);
  const nowIso = new Date(nowMs).toISOString();
  const { refund, percentage, tier } = calculateCancellationRefund(booking, nowMs);
  const learner = getMemberById(state, booking.learnerId);
  const offer = getOfferById(state, booking.offerId);
  if (!learner) {
    return { ok: false, state, message: 'Learner account not found.' };
  }

  const nextBalance = learner.credits + refund;
  const forfeited = booking.credits - refund;
  const txDescription =
    tier === 'FULL_100'
      ? `100% cancellation refund (>=2h notice) for "${offer?.title || bookingId}"`
      : `50% rounded-down refund (<2h notice, ${forfeited} cr forfeited) for "${offer?.title || bookingId}"`;

  const newTx = {
    id: `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    txKey,
    memberId: learner.id,
    type: 'CANCELLATION_REFUND',
    amount: refund,
    balanceAfter: nextBalance,
    relatedBookingId: bookingId,
    description: txDescription,
    timestamp: nowIso,
  };

  const nextState = {
    ...state,
    members: state.members.map((m) =>
      m.id === learner.id ? { ...m, credits: nextBalance } : m
    ),
    bookings: state.bookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            status: 'CANCELLED',
            cancelledAt: nowIso,
            refundAmount: refund,
            refundTier: tier,
          }
        : b
    ),
    transactions: [newTx, ...state.transactions],
  };

  return {
    ok: true,
    state: nextState,
    refund,
    percentage,
    message: `Booking ${bookingId} cancelled. Refunded ${refund} credit(s) (${percentage}% policy) and released the time slot.`,
  };
}

export function completeBooking({ state, bookingId, mentorId }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, state, message: 'Only the assigned mentor can complete this session.' };
  }
  if (booking.status !== 'CONFIRMED') {
    return {
      ok: false,
      state,
      message: `Cannot complete: booking is ${booking.status.toLowerCase()}.`,
    };
  }

  const nowMs = getEffectiveNow(state);
  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      state,
      message: 'Sessions can only be completed after their scheduled start time.',
    };
  }

  const txKey = `complete:${bookingId}`;
  if (state.transactions.some((tx) => tx.txKey === txKey)) {
    return { ok: false, state, message: 'Duplicate credit payout prevented.' };
  }

  const mentor = getMemberById(state, booking.mentorId);
  const offer = getOfferById(state, booking.offerId);
  if (!mentor) {
    return { ok: false, state, message: 'Mentor account not found.' };
  }

  const nowIso = new Date(nowMs).toISOString();
  const nextBalance = mentor.credits + booking.credits;

  const newTx = {
    id: `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    txKey,
    memberId: mentor.id,
    type: 'SESSION_EARNED',
    amount: booking.credits,
    balanceAfter: nextBalance,
    relatedBookingId: bookingId,
    description: `Mentor payout for completing "${offer?.title || bookingId}" (${bookingId})`,
    timestamp: nowIso,
  };

  const nextState = {
    ...state,
    members: state.members.map((m) =>
      m.id === mentor.id ? { ...m, credits: nextBalance } : m
    ),
    bookings: state.bookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            status: 'COMPLETED',
            completedAt: nowIso,
          }
        : b
    ),
    transactions: [newTx, ...state.transactions],
  };

  return {
    ok: true,
    state: nextState,
    message: `Session ${bookingId} marked completed! ${booking.credits} credit(s) transferred to ${mentor.name}.`,
  };
}

export function submitReview({ state, bookingId, reviewerId, rating, comment }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, state, message: 'Booking not found.' };
  }
  if (booking.learnerId !== reviewerId) {
    return { ok: false, state, message: 'Only the learner can review this session.' };
  }
  if (booking.status !== 'COMPLETED') {
    return {
      ok: false,
      state,
      message: 'Reviews are allowed only after the mentor completes the session.',
    };
  }
  if (state.reviews.some((r) => r.bookingId === bookingId)) {
    return {
      ok: false,
      state,
      message: 'You have already submitted a review for this session.',
    };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, state, message: 'Rating must be an integer between 1 and 5 stars.' };
  }

  const nowIso = new Date(getEffectiveNow(state)).toISOString();
  const newReview = {
    id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    bookingId,
    offerId: booking.offerId,
    reviewerId,
    rating: numericRating,
    comment: (comment || '').trim(),
    createdAt: nowIso,
  };

  const nextState = {
    ...state,
    reviews: [newReview, ...state.reviews],
  };

  return {
    ok: true,
    state: nextState,
    review: newReview,
    message: `Thank you! Your ${numericRating}-star review was saved and ratings updated.`,
  };
}

export function createOffer({
  state,
  mentorId,
  title,
  category,
  level,
  credits,
  description,
  slotStartTimes,
}) {
  const mentor = getMemberById(state, mentorId);
  if (!mentor) {
    return { ok: false, state, message: 'Mentor profile not found.' };
  }

  const cleanTitle = (title || '').trim();
  const cleanDesc = (description || '').trim();
  const creditCost = Number(credits);

  if (cleanTitle.length < 4) {
    return { ok: false, state, message: 'Offer title must be at least 4 characters.' };
  }
  if (cleanDesc.length < 10) {
    return { ok: false, state, message: 'Description must be at least 10 characters.' };
  }
  if (!Number.isInteger(creditCost) || creditCost < 1 || creditCost > 5) {
    return { ok: false, state, message: 'Credit cost must be an integer from 1 to 5.' };
  }

  const nowMs = getEffectiveNow(state);
  const validSlots = [];
  const seenStarts = new Set();

  for (const rawTime of slotStartTimes || []) {
    if (!rawTime) continue;
    const startMs = new Date(rawTime).getTime();
    if (Number.isNaN(startMs)) {
      return { ok: false, state, message: 'One of the provided slot dates is invalid.' };
    }
    if (startMs <= nowMs) {
      return {
        ok: false,
        state,
        message: 'All initial offer slots must be scheduled in the future.',
      };
    }
    const isoStart = new Date(startMs).toISOString();
    if (seenStarts.has(isoStart)) continue;
    seenStarts.add(isoStart);
    validSlots.push({
      id: `slot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      startTime: isoStart,
      endTime: new Date(startMs + ONE_HOUR_MS).toISOString(),
    });
  }

  if (validSlots.length === 0) {
    return { ok: false, state, message: 'Please add at least one future 1-hour time slot.' };
  }

  validSlots.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const newOffer = {
    id: `off-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    mentorId,
    title: cleanTitle,
    category,
    level,
    credits: creditCost,
    description: cleanDesc,
    createdAt: new Date(nowMs).toISOString(),
    slots: validSlots,
  };

  return {
    ok: true,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
    offer: newOffer,
    message: `Published "${cleanTitle}" (${creditCost} cr) with ${validSlots.length} slot(s).`,
  };
}

export function addSlotToOffer({ state, offerId, mentorId, startTime }) {
  const offer = getOfferById(state, offerId);
  if (!offer) {
    return { ok: false, state, message: 'Offer not found.' };
  }
  if (offer.mentorId !== mentorId) {
    return { ok: false, state, message: 'Only the offer owner can add slots.' };
  }
  const nowMs = getEffectiveNow(state);
  const startMs = new Date(startTime).getTime();
  if (Number.isNaN(startMs) || startMs <= nowMs) {
    return { ok: false, state, message: 'New slot must be a valid future date and time.' };
  }
  const isoStart = new Date(startMs).toISOString();
  if (offer.slots.some((s) => s.startTime === isoStart)) {
    return { ok: false, state, message: 'This exact time slot already exists on the offer.' };
  }

  const newSlot = {
    id: `slot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    startTime: isoStart,
    endTime: new Date(startMs + ONE_HOUR_MS).toISOString(),
  };

  const nextOffers = state.offers.map((o) =>
    o.id === offerId
      ? {
          ...o,
          slots: [...o.slots, newSlot].sort(
            (a, b) => new Date(a.startTime) - new Date(b.startTime)
          ),
        }
      : o
  );

  return {
    ok: true,
    state: { ...state, offers: nextOffers },
    message: 'Added new 1-hour slot to offer.',
  };
}

export function updateMemberRollNumber({ state, memberId, rollNumber }) {
  const cleaned = (rollNumber || '').trim();
  if (!cleaned) {
    return { ok: false, state, message: 'Roll Number cannot be empty.' };
  }
  return {
    ok: true,
    state: {
      ...state,
      members: state.members.map((m) =>
        m.id === memberId ? { ...m, rollNumber: cleaned } : m
      ),
    },
    message: `Roll Number updated to ${cleaned}.`,
  };
}

export function formatSlotRange(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const datePart = start.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startTime = start.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTime = end.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${startTime} – ${endTime}`;
}

export function toLocalDateTimeInputValue(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}
