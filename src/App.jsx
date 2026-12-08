import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Droplets,
  HeartHandshake,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { BLOOD_TYPES, CITIES, INITIAL_DONORS, INITIAL_REQUESTS } from './data/seedData.js';
import {
  checkDonorEligibility,
  findMatchingDonors,
  getCompatibleDonors,
  getCompatibleRecipients
} from './utils/bloodMatcher.js';

const STORAGE_DONORS = 'pulsebridge_donors_v1';
const STORAGE_REQUESTS = 'pulsebridge_requests_v1';

export default function App() {
  const [donors, setDonors] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DONORS);
      return saved ? JSON.parse(saved) : INITIAL_DONORS;
    } catch {
      return INITIAL_DONORS;
    }
  });

  const [requests, setRequests] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REQUESTS);
      return saved ? JSON.parse(saved) : INITIAL_REQUESTS;
    } catch {
      return INITIAL_REQUESTS;
    }
  });

  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'donors' | 'matrix'
  const [selectedRequestId, setSelectedRequestId] = useState(INITIAL_REQUESTS[0].id);
  const [onlyEligible, setOnlyEligible] = useState(true);
  const [maxRadiusKm, setMaxRadiusKm] = useState(800);
  const [matrixGroup, setMatrixGroup] = useState('O-');

  // New Request Form
  const [reqHospital, setReqHospital] = useState('');
  const [reqCity, setReqCity] = useState(CITIES[0].name);
  const [reqBloodType, setReqBloodType] = useState('O+');
  const [reqUnits, setReqUnits] = useState(2);
  const [reqUrgency, setReqUrgency] = useState('Critical');

  // New Donor Form
  const [donorName, setDonorName] = useState('');
  const [donorBloodType, setDonorBloodType] = useState('O+');
  const [donorCity, setDonorCity] = useState(CITIES[0].name);
  const [donorAge, setDonorAge] = useState(24);
  const [donorWeight, setDonorWeight] = useState(65);
  const [donorLastDate, setDonorLastDate] = useState('');
  const [donorPhone, setDonorPhone] = useState('');

  // Eligibility Self-Checker
  const [checkAge, setCheckAge] = useState(25);
  const [checkWeight, setCheckWeight] = useState(62);
  const [checkLastDate, setCheckLastDate] = useState('2026-09-10');
  const [checkHealthy, setCheckHealthy] = useState(true);

  useEffect(() => {
    localStorage.setItem(STORAGE_DONORS, JSON.stringify(donors));
  }, [donors]);

  useEffect(() => {
    localStorage.setItem(STORAGE_REQUESTS, JSON.stringify(requests));
  }, [requests]);

  const selectedRequest =
    requests.find((r) => r.id === selectedRequestId) || requests[0] || null;

  const matchedDonors = useMemo(() => {
    if (!selectedRequest) return [];
    return findMatchingDonors(donors, {
      bloodType: selectedRequest.bloodType,
      lat: selectedRequest.lat,
      lon: selectedRequest.lon,
      maxDistanceKm: maxRadiusKm,
      onlyEligible
    });
  }, [donors, selectedRequest, maxRadiusKm, onlyEligible]);

  const selfEligibility = useMemo(
    () =>
      checkDonorEligibility({
        age: Number(checkAge),
        weightKg: Number(checkWeight),
        lastDonationDate: checkLastDate,
        healthy: checkHealthy
      }),
    [checkAge, checkWeight, checkLastDate, checkHealthy]
  );

  const eligibleDonorCount = useMemo(
    () => donors.filter((d) => checkDonorEligibility(d).eligible).length,
    [donors]
  );

  const openUnitsNeeded = useMemo(
    () =>
      requests.reduce(
        (sum, r) => sum + Math.max(0, r.unitsNeeded - r.unitsFulfilled),
        0
      ),
    [requests]
  );

  const handlePledgeUnit = (requestId) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.unitsFulfilled < r.unitsNeeded
          ? { ...r, unitsFulfilled: r.unitsFulfilled + 1 }
          : r
      )
    );
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (!reqHospital.trim()) return;
    const cityMeta = CITIES.find((c) => c.name === reqCity) || CITIES[0];
    const nextReq = {
      id: `req-${Date.now()}`,
      patientCode: `ER-${Math.floor(1000 + Math.random() * 9000)}`,
      hospital: reqHospital.trim(),
      city: cityMeta.name,
      lat: cityMeta.lat,
      lon: cityMeta.lon,
      bloodType: reqBloodType,
      unitsNeeded: Math.max(1, Number(reqUnits)),
      unitsFulfilled: 0,
      urgency: reqUrgency,
      notes: 'Live urgent hospital blood bank request.',
      createdAt: new Date().toISOString()
    };
    setRequests((prev) => [nextReq, ...prev]);
    setSelectedRequestId(nextReq.id);
    setReqHospital('');
  };

  const handleRegisterDonor = (e) => {
    e.preventDefault();
    if (!donorName.trim()) return;
    const cityMeta = CITIES.find((c) => c.name === donorCity) || CITIES[0];
    const nextDonor = {
      id: `dn-${Date.now()}`,
      name: donorName.trim(),
      bloodType: donorBloodType,
      city: cityMeta.name,
      lat: cityMeta.lat,
      lon: cityMeta.lon,
      age: Number(donorAge),
      weightKg: Number(donorWeight),
      lastDonationDate: donorLastDate,
      phone: donorPhone.trim() || '+91-90000-00000',
      verified: true,
      donationsCount: donorLastDate ? 1 : 0
    };
    setDonors((prev) => [nextDonor, ...prev]);
    setDonorName('');
    setDonorPhone('');
    setActiveTab('requests');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-red-700 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-white">
                PulseBridge <span className="text-rose-400 font-semibold">Blood Network</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                Real-Time Donor Matching, Eligibility & Hospital Requests
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2 text-xs">
            {[
              { id: 'requests', label: 'Urgent Requests & Match' },
              { id: 'donors', label: 'Register Donor & Eligibility' },
              { id: 'matrix', label: 'ABO/Rh Compatibility' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: 'Registered Donors',
              value: donors.length,
              sub: `${eligibleDonorCount} eligible right now`,
              icon: HeartHandshake,
              color: 'text-rose-400'
            },
            {
              label: 'Active Requests',
              value: requests.length,
              sub: `${openUnitsNeeded} unit(s) still needed`,
              icon: AlertCircle,
              color: 'text-amber-400'
            },
            {
              label: 'Matched For Selected',
              value: matchedDonors.length,
              sub: selectedRequest ? `${selectedRequest.bloodType} at ${selectedRequest.city}` : 'Select request',
              icon: Activity,
              color: 'text-emerald-400'
            },
            {
              label: 'Cooldown Standard',
              value: '56 Days',
              sub: 'Whole-blood safety rule',
              icon: Clock,
              color: 'text-sky-400'
            }
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    {kpi.label}
                  </div>
                  <div className="text-2xl font-extrabold text-white font-mono mt-0.5">
                    {kpi.value}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{kpi.sub}</div>
                </div>
                <Icon className={`w-6 h-6 ${kpi.color} shrink-0`} />
              </div>
            );
          })}
        </section>

        {/* Tab 1: Urgent Requests & Real-Time Donor Matching */}
        {activeTab === 'requests' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Urgent Requests + New Request Form */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-3">
                <h2 className="text-sm font-bold text-white">Urgent Hospital Blood Requests</h2>
                <div className="space-y-2.5">
                  {requests.map((req) => {
                    const isSelected = selectedRequest?.id === req.id;
                    const fulfilled = req.unitsFulfilled >= req.unitsNeeded;
                    return (
                      <div
                        key={req.id}
                        onClick={() => setSelectedRequestId(req.id)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition ${
                          isSelected
                            ? 'bg-rose-500/10 border-rose-500/40'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-xs font-extrabold">
                                {req.bloodType}
                              </span>
                              <span className="text-xs font-bold text-white">{req.hospital}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {req.city}
                              </span>
                              <span>• Case {req.patientCode}</span>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              req.urgency === 'Critical'
                                ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {req.urgency}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-300 mt-2">{req.notes}</p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="text-[11px] font-mono text-slate-300">
                            Units: {req.unitsFulfilled} / {req.unitsNeeded}
                          </div>
                          <button
                            type="button"
                            disabled={fulfilled}
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePledgeUnit(req.id);
                            }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[11px] font-semibold transition"
                          >
                            {fulfilled ? 'Fulfilled' : '+ Pledge 1 Unit'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Post Urgent Request Form */}
              <form
                onSubmit={handleCreateRequest}
                className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-rose-400" />
                  <h3 className="text-sm font-bold text-white">Post Urgent Blood Request</h3>
                </div>
                <input
                  type="text"
                  required
                  value={reqHospital}
                  onChange={(e) => setReqHospital(e.target.value)}
                  placeholder="Hospital / Blood Bank Name"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <select
                    value={reqCity}
                    onChange={(e) => setReqCity(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-slate-200"
                  >
                    {CITIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={reqBloodType}
                    onChange={(e) => setReqBloodType(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-slate-200"
                  >
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                  <select
                    value={reqUrgency}
                    onChange={(e) => setReqUrgency(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-slate-200"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Standard">Standard</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={reqUnits}
                    onChange={(e) => setReqUnits(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
                >
                  Broadcast Request & Match Donors
                </button>
              </form>
            </div>

            {/* Right: Live Matched Donors */}
            <div className="lg:col-span-7 rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Compatible Donors{' '}
                    {selectedRequest ? `for ${selectedRequest.bloodType} (${selectedRequest.hospital})` : ''}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Accepts: {selectedRequest ? getCompatibleDonors(selectedRequest.bloodType).join(', ') : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyEligible}
                      onChange={(e) => setOnlyEligible(e.target.checked)}
                      className="accent-rose-500"
                    />
                    <span>Eligible only</span>
                  </label>
                  <select
                    value={maxRadiusKm}
                    onChange={(e) => setMaxRadiusKm(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-slate-200"
                  >
                    <option value={50}>Within 50 km</option>
                    <option value={350}>Within 350 km</option>
                    <option value={800}>Within 800 km</option>
                    <option value={2500}>All India (2500 km)</option>
                  </select>
                </div>
              </div>

              {matchedDonors.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No matching donors inside {maxRadiusKm} km. Try expanding search radius or unchecking "Eligible only".
                </div>
              ) : (
                <div className="space-y-2.5">
                  {matchedDonors.map((d) => (
                    <div
                      key={d.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
                            {d.bloodType}
                          </span>
                          <span className="text-sm font-bold text-white">{d.name}</span>
                          {d.isExactMatch && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">
                              Exact Match
                            </span>
                          )}
                          {d.verified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" title="Verified Donor" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-3">
                          <span>{d.city} • {d.distanceKm} km away</span>
                          <span>Age {d.age} • {d.weightKg} kg</span>
                          <span>{d.donationsCount} past donations</span>
                        </div>
                        {!d.eligibility.eligible && (
                          <div className="text-[11px] text-amber-400">
                            {d.eligibility.reasons[0]}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                            d.eligibility.eligible
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {d.eligibility.eligible ? 'Ready to Donate' : 'Cooldown'}
                        </span>
                        <a
                          href={`tel:${d.phone}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200"
                        >
                          <Phone className="w-3.5 h-3.5 text-sky-400" />
                          <span>{d.phone}</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tab 2: Donor Registration & Eligibility Calculator */}
        {activeTab === 'donors' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form
              onSubmit={handleRegisterDonor}
              className="rounded-2xl bg-slate-900/75 border border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-rose-400" />
                <h2 className="text-sm font-bold text-white">Register as a Blood Donor</h2>
              </div>
              <input
                type="text"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-3 text-xs">
                <select
                  value={donorBloodType}
                  onChange={(e) => setDonorBloodType(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                >
                  {BLOOD_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      Blood Group: {bt}
                    </option>
                  ))}
                </select>
                <select
                  value={donorCity}
                  onChange={(e) => setDonorCity(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                >
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      City: {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="18"
                  max="65"
                  value={donorAge}
                  onChange={(e) => setDonorAge(e.target.value)}
                  placeholder="Age"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
                <input
                  type="number"
                  min="40"
                  max="150"
                  value={donorWeight}
                  onChange={(e) => setDonorWeight(e.target.value)}
                  placeholder="Weight (kg)"
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Last Donation Date (optional)
                  </label>
                  <input
                    type="date"
                    value={donorLastDate}
                    onChange={(e) => setDonorLastDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Phone Contact</label>
                  <input
                    type="text"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    placeholder="+91-98..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
              >
                Save Donor Profile
              </button>
            </form>

            {/* 56-Day Eligibility Checker */}
            <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-5 space-y-4">
              <h2 className="text-sm font-bold text-white">Donor Eligibility & 56-Day Tracker</h2>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Age (yrs)</label>
                  <input
                    type="number"
                    value={checkAge}
                    onChange={(e) => setCheckAge(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={checkWeight}
                    onChange={(e) => setCheckWeight(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Last Donation</label>
                  <input
                    type="date"
                    value={checkLastDate}
                    onChange={(e) => setCheckLastDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={checkHealthy}
                  onChange={(e) => setCheckHealthy(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Feeling healthy today (no fever, recent antibiotics, or cold symptoms)</span>
              </label>

              <div
                className={`p-4 rounded-xl border ${
                  selfEligibility.eligible
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                }`}
              >
                <div className="text-sm font-bold">
                  {selfEligibility.eligible
                    ? 'Eligible to Donate Today'
                    : 'Currently Ineligible / In Recovery Window'}
                </div>
                {selfEligibility.eligible ? (
                  <p className="text-xs mt-1">
                    All safety criteria met. Remember to hydrate well and eat before arriving.
                  </p>
                ) : (
                  <ul className="text-xs mt-1 list-disc list-inside space-y-0.5">
                    {selfEligibility.reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                    {selfEligibility.nextEligibleDate && (
                      <li>Next eligible date: {selfEligibility.nextEligibleDate}</li>
                    )}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Tab 3: Interactive ABO/Rh Compatibility Matrix */}
        {activeTab === 'matrix' && (
          <section className="rounded-2xl bg-slate-900/75 border border-slate-800 p-5 space-y-4">
            <h2 className="text-sm font-bold text-white">Interactive ABO / RhD Compatibility Explorer</h2>
            <div className="flex flex-wrap gap-2">
              {BLOOD_TYPES.map((bt) => (
                <button
                  key={bt}
                  type="button"
                  onClick={() => setMatrixGroup(bt)}
                  className={`px-4 py-2 rounded-xl text-sm font-extrabold transition ${
                    matrixGroup === bt
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {bt}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs font-semibold text-emerald-400 mb-2">
                  {matrixGroup} can SAFELY DONATE red blood cells to:
                </div>
                <div className="flex flex-wrap gap-2">
                  {getCompatibleRecipients(matrixGroup).map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs font-semibold text-sky-400 mb-2">
                  {matrixGroup} can SAFELY RECEIVE red blood cells from:
                </div>
                <div className="flex flex-wrap gap-2">
                  {getCompatibleDonors(matrixGroup).map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-bold"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
