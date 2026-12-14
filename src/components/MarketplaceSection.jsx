import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, LEVELS } from '../data/seedData.js';
import { SkillOfferCard } from './SkillOfferCard.jsx';
import { getMemberById, getOfferRatingStats } from '../utils/skillSwapEngine.js';

export function MarketplaceSection({
  state,
  activeMember,
  effectiveNowMs,
  onBookSlot,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [sortBy, setSortBy] = useState('rating');

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = state.offers.filter((offer) => {
      if (categoryFilter !== 'All' && offer.category !== categoryFilter) {
        return false;
      }
      if (levelFilter !== 'All' && offer.level !== levelFilter) {
        return false;
      }
      if (q) {
        const mentor = getMemberById(state, offer.mentorId);
        const haystack = `${offer.title} ${offer.description} ${offer.category} ${
          mentor?.name || ''
        }`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return matched.sort((a, b) => {
      if (sortBy === 'credits-asc') {
        return a.credits - b.credits;
      }
      if (sortBy === 'credits-desc') {
        return b.credits - a.credits;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === 'reviews') {
        const ra = getOfferRatingStats(a.id, state.reviews);
        const rb = getOfferRatingStats(b.id, state.reviews);
        return rb.count - ra.count || rb.average - ra.average;
      }
      // Default: highest rated
      const ra = getOfferRatingStats(a.id, state.reviews);
      const rb = getOfferRatingStats(b.id, state.reviews);
      return rb.average - ra.average || rb.count - ra.count;
    });
  }, [state.offers, state.members, state.reviews, searchQuery, categoryFilter, levelFilter, sortBy]);

  return (
    <div className="section-stack">
      <div className="section-header">
        <div>
          <h1 className="page-title">Skill Marketplace</h1>
          <p className="page-sub">
            Browse {state.offers.length} peer-led 1-hour sessions. Filter by skill category,
            level, or credit cost.
          </p>
        </div>
        <div className="results-count">{filteredOffers.length} offers shown</div>
      </div>

      <section className="card filter-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search skill offers"
            placeholder="Search React, Figma, SQL, pitch deck, mentor name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <div className="filter-group">
            <SlidersHorizontal size={14} />
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Filter by level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
          >
            <option value="All">All Levels</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort skill offers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="rating">Sort: Highest Rated</option>
            <option value="credits-asc">Sort: Credits (Low → High)</option>
            <option value="credits-desc">Sort: Credits (High → Low)</option>
            <option value="reviews">Sort: Most Reviewed</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
      </section>

      {filteredOffers.length === 0 ? (
        <div className="card empty-box">
          <p>No skill offers match your current filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setLevelFilter('All');
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="offers-grid">
          {filteredOffers.map((offer) => (
            <SkillOfferCard
              key={offer.id}
              offer={offer}
              mentor={getMemberById(state, offer.mentorId)}
              activeMember={activeMember}
              bookings={state.bookings}
              reviews={state.reviews}
              effectiveNowMs={effectiveNowMs}
              onBookSlot={onBookSlot}
            />
          ))}
        </div>
      )}
    </div>
  );
}
