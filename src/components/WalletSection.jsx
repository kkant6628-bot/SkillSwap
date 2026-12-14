import React, { useState } from 'react';
import { Wallet, ArrowUpRight, ArrowDownLeft, Lock, History } from 'lucide-react';
import { getActiveLearnerBookings, getMemberById } from '../utils/skillSwapEngine.js';

const TX_LABELS = {
  STARTING_GRANT: { label: 'Starting Grant', cls: 'grant' },
  BOOKING_HOLD: { label: 'Booking Escrow', cls: 'debit' },
  CANCELLATION_REFUND: { label: 'Cancel Refund', cls: 'refund' },
  SESSION_EARNED: { label: 'Mentor Payout', cls: 'earned' },
};

export function WalletSection({ state, activeMember }) {
  const [scope, setScope] = useState('member');

  const memberTxs = state.transactions.filter((tx) => tx.memberId === activeMember.id);
  const displayedTxs = scope === 'all' ? state.transactions : memberTxs;

  const activeLearnerBookings = getActiveLearnerBookings(activeMember.id, state.bookings);
  const escrowHeld = activeLearnerBookings.reduce((sum, b) => sum + b.credits, 0);

  const totalEarned = memberTxs
    .filter((tx) => tx.type === 'SESSION_EARNED')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalRefunded = memberTxs
    .filter((tx) => tx.type === 'CANCELLATION_REFUND')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalHeldSpent = memberTxs
    .filter((tx) => tx.type === 'BOOKING_HOLD')
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  return (
    <div className="section-stack">
      <div className="section-header">
        <div>
          <h1 className="page-title">Credit Wallet</h1>
          <p className="page-sub">
            Transparent credit ledger for <strong>{activeMember.name}</strong> ({activeMember.rollNumber}).
          </p>
        </div>
      </div>

      <section className="kpi-grid">
        <div className="card kpi-card highlight-card">
          <div className="kpi-icon purple">
            <Wallet size={20} />
          </div>
          <div>
            <div className="kpi-label">Available Balance</div>
            <div className="kpi-value">{activeMember.credits} cr</div>
            <div className="kpi-sub">Ready to spend on 1h sessions</div>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-icon blue">
            <Lock size={20} />
          </div>
          <div>
            <div className="kpi-label">Held in Escrow</div>
            <div className="kpi-value">{escrowHeld} cr</div>
            <div className="kpi-sub">Across {activeLearnerBookings.length} active booking(s)</div>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-icon indigo">
            <ArrowUpRight size={20} />
          </div>
          <div>
            <div className="kpi-label">Earned Teaching</div>
            <div className="kpi-value">+{totalEarned} cr</div>
            <div className="kpi-sub">Transferred on session completion</div>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-icon amber">
            <ArrowDownLeft size={20} />
          </div>
          <div>
            <div className="kpi-label">Booked / Refunded</div>
            <div className="kpi-value">
              {totalHeldSpent} / +{totalRefunded} cr
            </div>
            <div className="kpi-sub">Lifetime debits & cancellation refunds</div>
          </div>
        </div>
      </section>

      <section className="card panel">
        <div className="panel-header">
          <div className="panel-title-row">
            <History size={18} />
            <div>
              <h2>Transaction History</h2>
              <p className="muted-sm">
                Immutable ledger with unique transaction keys preventing duplicates
              </p>
            </div>
          </div>

          <div className="segmented-control">
            <button
              type="button"
              className={scope === 'member' ? 'active' : ''}
              onClick={() => setScope('member')}
            >
              {activeMember.name.split(' ')[0]}&apos;s Ledger ({memberTxs.length})
            </button>
            <button
              type="button"
              className={scope === 'all' ? 'active' : ''}
              onClick={() => setScope('all')}
            >
              All Members ({state.transactions.length})
            </button>
          </div>
        </div>

        {displayedTxs.length === 0 ? (
          <div className="empty-box">No transactions recorded yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  {scope === 'all' && <th>Member</th>}
                  <th>Type</th>
                  <th>Booking ID</th>
                  <th>Description</th>
                  <th className="num-col">Amount</th>
                  <th className="num-col">Balance</th>
                </tr>
              </thead>
              <tbody>
                {displayedTxs.map((tx) => {
                  const meta = TX_LABELS[tx.type] || { label: tx.type, cls: 'grant' };
                  const owner = getMemberById(state, tx.memberId);
                  const isPositive = tx.amount > 0;
                  const isZero = tx.amount === 0;
                  return (
                    <tr key={tx.id}>
                      <td className="nowrap muted-sm">
                        {new Date(tx.timestamp).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      {scope === 'all' && (
                        <td className="nowrap">
                          <strong>{owner?.name || tx.memberId}</strong>
                        </td>
                      )}
                      <td>
                        <span className={`tx-badge ${meta.cls}`}>{meta.label}</span>
                      </td>
                      <td>
                        {tx.relatedBookingId ? (
                          <span className="mono-chip">{tx.relatedBookingId}</span>
                        ) : (
                          <span className="muted-sm">—</span>
                        )}
                      </td>
                      <td>{tx.description}</td>
                      <td
                        className={`num-col fw-600 ${
                          isZero ? 'muted-sm' : isPositive ? 'text-green' : 'text-red'
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount} cr
                      </td>
                      <td className="num-col fw-600">{tx.balanceAfter} cr</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
