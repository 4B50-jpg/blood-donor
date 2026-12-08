export const BLOOD_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const CITIES = [
  { name: 'Hyderabad', lat: 17.385, lon: 78.4867 },
  { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707 },
  { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
  { name: 'New Delhi', lat: 28.6139, lon: 77.209 },
  { name: 'Vijayawada', lat: 16.5062, lon: 80.648 }
];

export const INITIAL_DONORS = [
  {
    id: 'dn-1',
    name: 'Aarav Sharma',
    bloodType: 'O-',
    city: 'Hyderabad',
    lat: 17.412,
    lon: 78.468,
    age: 26,
    weightKg: 70,
    lastDonationDate: '2026-08-10',
    phone: '+91-98490-11201',
    verified: true,
    donationsCount: 6
  },
  {
    id: 'dn-2',
    name: 'Priya Nair',
    bloodType: 'A+',
    city: 'Hyderabad',
    lat: 17.445,
    lon: 78.391,
    age: 29,
    weightKg: 58,
    lastDonationDate: '2026-11-15',
    phone: '+91-98490-22314',
    verified: true,
    donationsCount: 4
  },
  {
    id: 'dn-3',
    name: 'Karthik Reddy',
    bloodType: 'B+',
    city: 'Vijayawada',
    lat: 16.518,
    lon: 80.632,
    age: 24,
    weightKg: 74,
    lastDonationDate: '2026-07-02',
    phone: '+91-98490-33490',
    verified: true,
    donationsCount: 5
  },
  {
    id: 'dn-4',
    name: 'Meera Iyer',
    bloodType: 'AB-',
    city: 'Chennai',
    lat: 13.065,
    lon: 80.249,
    age: 31,
    weightKg: 56,
    lastDonationDate: '2026-09-01',
    phone: '+91-98490-44582',
    verified: true,
    donationsCount: 8
  },
  {
    id: 'dn-5',
    name: 'Rohan Kulkarni',
    bloodType: 'O+',
    city: 'Mumbai',
    lat: 19.092,
    lon: 72.885,
    age: 27,
    weightKg: 68,
    lastDonationDate: '2026-06-20',
    phone: '+91-98490-55671',
    verified: true,
    donationsCount: 9
  },
  {
    id: 'dn-6',
    name: 'Ananya Verma',
    bloodType: 'B-',
    city: 'Bengaluru',
    lat: 12.958,
    lon: 77.612,
    age: 25,
    weightKg: 54,
    lastDonationDate: '2026-09-18',
    phone: '+91-98490-66709',
    verified: true,
    donationsCount: 3
  },
  {
    id: 'dn-7',
    name: 'Vikram Patel',
    bloodType: 'A-',
    city: 'New Delhi',
    lat: 28.628,
    lon: 77.219,
    age: 34,
    weightKg: 76,
    lastDonationDate: '2026-08-29',
    phone: '+91-98490-77832',
    verified: true,
    donationsCount: 11
  },
  {
    id: 'dn-8',
    name: 'Divya Krishnan',
    bloodType: 'AB+',
    city: 'Hyderabad',
    lat: 17.392,
    lon: 78.512,
    age: 22,
    weightKg: 55,
    lastDonationDate: '',
    phone: '+91-98490-88940',
    verified: false,
    donationsCount: 0
  }
];

export const INITIAL_REQUESTS = [
  {
    id: 'req-1',
    patientCode: 'ER-4092',
    hospital: 'Apollo Jubilee Hills Blood Bank',
    city: 'Hyderabad',
    lat: 17.425,
    lon: 78.412,
    bloodType: 'A+',
    unitsNeeded: 3,
    unitsFulfilled: 1,
    urgency: 'Critical',
    notes: 'Scheduled emergency cardiac surgery — platelets/packed RBCs needed.',
    createdAt: '2026-12-08T06:45:00Z'
  },
  {
    id: 'req-2',
    patientCode: 'ICU-1184',
    hospital: 'Manipal Hospital Trauma Center',
    city: 'Vijayawada',
    lat: 16.498,
    lon: 80.625,
    bloodType: 'B+',
    unitsNeeded: 2,
    unitsFulfilled: 0,
    urgency: 'High',
    notes: 'Post-accident orthopedic transfusion support.',
    createdAt: '2026-12-08T07:20:00Z'
  },
  {
    id: 'req-3',
    patientCode: 'NICU-772',
    hospital: 'KEM Hospital Blood Center',
    city: 'Mumbai',
    lat: 19.002,
    lon: 72.842,
    bloodType: 'O-',
    unitsNeeded: 2,
    unitsFulfilled: 1,
    urgency: 'Critical',
    notes: 'Universal negative crossmatch required for neonatal care.',
    createdAt: '2026-12-08T07:55:00Z'
  }
];
