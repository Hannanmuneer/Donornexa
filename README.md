# DonorNexa Frontend

React + Vite frontend for the DonorNexa Express/MongoDB backend.

## Requirements
- Node.js 22.12+ (the supplied Vite 8 toolchain requires a recent Node 22 release)
- npm
- DonorNexa backend running at `http://localhost:5000`
- Backend CORS allowlist must include `http://localhost:5173`

## Setup (Windows PowerShell)
```powershell
cd "D:\MUET\7th Semester\WE\DonorNexa\Frontend"
Copy-Item .env.example .env -ErrorAction SilentlyContinue
npm.cmd install
npm.cmd run dev
```
Open `http://localhost:5173`.

## Production build
```powershell
npm.cmd run build
npm.cmd run preview
```

## API configuration
The `.env.example` contains `VITE_API_URL=http://localhost:5000/api`. Change it only if your backend uses another address, then restart Vite.

## Backend route integration
The frontend is mapped to the actual Express route prefixes in the supplied backend: `/public`, `/auth`, `/donors`, `/hospitals`, `/blood-requests`, `/request-matches`, `/donations`, `/inventory`, `/notifications`, and `/admin`.

## Page coverage
All 38 specified destinations are present in React Router. Edit/detail destinations reuse the corresponding profile/list workflow rather than duplicating fragile page code. See `PAGE-COVERAGE.md`.

## Important workflow notes
- Donor and hospital users create their account first, then complete their role-specific profile.
- Hospitals must upload their licence and be approved by an administrator before creating blood requests.
- Hospitals generate ranked matches from their own requests.
- Donors can accept or decline their own notified matches.
- Hospital contact reveal is available only after acceptance and is audited by the backend.
- Donation verification records exactly one unit for an accepted match, as required by the backend API; the transaction updates the request, inventory and donor history.
- Admin notifications are represented by recent system activity because the supplied backend notification API only authorizes donor and hospital roles.
- Blood compatibility and donor eligibility are preliminary software filters, not medical clearance. Qualified hospital/blood-bank professionals make actual suitability and transfusion decisions.

## Security and test data
Use fictional/synthetic test accounts and data only. Do not commit `.env`, tokens, real personal data, donor medical details, or uploaded licences. The frontend stores the short-lived JWT in browser local storage for this project; use HTTPS and review token-storage hardening before any production deployment.

## Build verification
All project JSX/JS files were statically syntax-checked and local imports were checked during preparation. Run `npm.cmd install` and `npm.cmd run build` on the development machine to verify dependency installation and the final Vite production build.
