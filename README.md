# PulseBridge — Blood Donor & Urgent Request Platform

A web platform connecting blood donors with recipients and local hospitals in real time—featuring ABO/Rh compatibility matching, 56-day donor eligibility tracking, urgent blood request management, and hospital blood bank stock visibility.

## Features

- **Real-Time Donor Matcher:** Matches compatible blood groups (`O-` through `AB+`) ranked by exact type priority and Haversine distance from the requesting hospital.
- **Urgent Hospital Requests Board:** Post emergency blood requests (`Critical`, `High`, `Standard`), pledge donor units, and track fulfillment progress.
- **56-Day Eligibility & Readiness Tracker:** Validates donor age (18–65), minimum weight (50 kg), health readiness, and whole-blood cooldown window.
- **Interactive ABO/Rh Compatibility Matrix:** Inspect safe donor and recipient pairings for every blood group.
- **Donor Registration & Persistence:** Register new donors or emergency requests with browser `localStorage` persistence.

## Local Development

```bash
npm install
npm test
npm run dev
```

Production build:

```bash
npm run build
```

## License

Apache License 2.0 — see [LICENSE](./LICENSE).
