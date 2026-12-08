import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCompatibleDonors,
  getCompatibleRecipients,
  checkDonorEligibility,
  findMatchingDonors
} from '../src/utils/bloodMatcher.js';
import { INITIAL_DONORS } from '../src/data/seedData.js';

test('ABO/Rh compatibility obeys universal donor (O-) and universal recipient (AB+)', () => {
  assert.deepEqual(getCompatibleDonors('O-'), ['O-']);
  assert.equal(getCompatibleDonors('AB+').length, 8);
  assert.equal(getCompatibleRecipients('O-').length, 8);
  assert.deepEqual(getCompatibleRecipients('AB+'), ['AB+']);
});

test('checkDonorEligibility enforces 56-day cooldown and age/weight rules', () => {
  const refDate = new Date('2026-12-08T00:00:00Z');

  const recentDonor = checkDonorEligibility(
    { age: 25, weightKg: 65, lastDonationDate: '2026-11-15' },
    refDate
  );
  assert.equal(recentDonor.eligible, false);
  assert.ok(recentDonor.daysRemaining > 0);

  const readyDonor = checkDonorEligibility(
    { age: 25, weightKg: 65, lastDonationDate: '2026-08-10' },
    refDate
  );
  assert.equal(readyDonor.eligible, true);
  assert.equal(readyDonor.daysRemaining, 0);

  const underweight = checkDonorEligibility(
    { age: 22, weightKg: 46, lastDonationDate: '' },
    refDate
  );
  assert.equal(underweight.eligible, false);
});

test('findMatchingDonors prioritizes eligible exact/compatible donors by distance', () => {
  const refDate = new Date('2026-12-08T00:00:00Z');
  const matches = findMatchingDonors(
    INITIAL_DONORS,
    { bloodType: 'A+', lat: 17.425, lon: 78.412, maxDistanceKm: 1500, onlyEligible: true },
    refDate
  );
  assert.ok(matches.length >= 2);
  assert.ok(matches.every((m) => m.eligibility.eligible));
  assert.ok(matches.every((m) => ['O-', 'O+', 'A-', 'A+'].includes(m.bloodType)));
});
