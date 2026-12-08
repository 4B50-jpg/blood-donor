const COOLDOWN_DAYS = 56;
const EARTH_RADIUS_KM = 6371;

/**
 * Red blood cell (RBC) compatibility:
 * Map of recipient blood type -> compatible donor blood types.
 */
export const RECIPIENT_COMPATIBILITY = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
};

export function getCompatibleDonors(recipientType) {
  return RECIPIENT_COMPATIBILITY[recipientType] || [];
}

export function getCompatibleRecipients(donorType) {
  return Object.entries(RECIPIENT_COMPATIBILITY)
    .filter(([, donors]) => donors.includes(donorType))
    .map(([recipient]) => recipient);
}

export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))).toFixed(1));
}

/**
 * Checks whether a donor is eligible to donate whole blood on `referenceDate`.
 */
export function checkDonorEligibility(
  { age, weightKg, lastDonationDate, healthy = true },
  referenceDate = new Date()
) {
  const reasons = [];
  if (age < 18 || age > 65) {
    reasons.push('Age must be between 18 and 65 years.');
  }
  if (weightKg < 50) {
    reasons.push('Minimum body weight for donation is 50 kg.');
  }
  if (!healthy) {
    reasons.push('Donor must be free of fever, infection, or recent illness.');
  }

  let daysSinceLast = null;
  let daysRemaining = 0;
  let nextEligibleDate = null;

  if (lastDonationDate) {
    const last = new Date(`${lastDonationDate}T00:00:00Z`);
    const ref = new Date(
      Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate())
    );
    daysSinceLast = Math.floor((ref - last) / (1000 * 60 * 60 * 24));
    if (daysSinceLast < COOLDOWN_DAYS) {
      daysRemaining = COOLDOWN_DAYS - Math.max(0, daysSinceLast);
      const next = new Date(last.getTime() + COOLDOWN_DAYS * 86400000);
      nextEligibleDate = next.toISOString().slice(0, 10);
      reasons.push(`56-day recovery cooldown active (${daysRemaining} day(s) remaining).`);
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    daysSinceLast,
    daysRemaining,
    nextEligibleDate
  };
}

/**
 * Finds and ranks compatible donors for a hospital blood request.
 */
export function findMatchingDonors(
  donors,
  { bloodType, lat, lon, maxDistanceKm = 500, onlyEligible = false },
  referenceDate = new Date()
) {
  const allowedTypes = new Set(getCompatibleDonors(bloodType));

  return donors
    .filter((donor) => allowedTypes.has(donor.bloodType))
    .map((donor) => {
      const distanceKm = haversineDistanceKm(lat, lon, donor.lat, donor.lon);
      const eligibility = checkDonorEligibility(donor, referenceDate);
      const isExactMatch = donor.bloodType === bloodType;
      return {
        ...donor,
        distanceKm,
        eligibility,
        isExactMatch
      };
    })
    .filter((d) => d.distanceKm <= maxDistanceKm && (!onlyEligible || d.eligibility.eligible))
    .sort((a, b) => {
      if (a.eligibility.eligible !== b.eligibility.eligible) {
        return a.eligibility.eligible ? -1 : 1;
      }
      if (a.isExactMatch !== b.isExactMatch) {
        return a.isExactMatch ? -1 : 1;
      }
      return a.distanceKm - b.distanceKm;
    });
}
