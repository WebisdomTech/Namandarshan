const { describe, it, expect } = require('vitest');
const { calculateWalletDebitAmount } = require('./bookingBilling');

describe('calculateWalletDebitAmount', () => {
  it('charges based on actual consultation minutes once pandit joins', () => {
    const panditJoinedAt = new Date(Date.now() - 10 * 60 * 1000);
    const endedAt = new Date(panditJoinedAt.getTime() + 10 * 60 * 1000);
    const booking = {
      bookingFee: 300,
      durationMinutes: 10,
      sessionStartedAt: panditJoinedAt,
      panditJoinedAt,
    };

    expect(calculateWalletDebitAmount(booking, endedAt)).toBe(300);
  });

  it('rounds partial minutes up to the next minute after connection established', () => {
    const panditJoinedAt = new Date(Date.now() - 90 * 1000);
    const booking = {
      bookingFee: 300,
      durationMinutes: 5,
      sessionStartedAt: panditJoinedAt,
      panditJoinedAt,
    };

    expect(calculateWalletDebitAmount(booking, new Date())).toBe(120);
  });

  it('returns zero when pandit has not joined (connection not established)', () => {
    const booking = {
      bookingFee: 300,
      durationMinutes: 10,
      sessionStartedAt: new Date(),
      panditJoinedAt: null,
    };

    expect(calculateWalletDebitAmount(booking, new Date())).toBe(0);
  });

  it('returns zero when booking has no usable billing data', () => {
    expect(calculateWalletDebitAmount(null)).toBe(0);
    expect(calculateWalletDebitAmount({})).toBe(0);
  });
});
