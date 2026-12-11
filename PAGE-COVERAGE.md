# DonorNexa – 38 Page Coverage

The frontend uses shared reusable workflows while exposing all 38 required routes. Each route is protected by role where appropriate.

## Public portal (6)
1. Home – live public statistics and emergency preview.
2. Active Emergencies – live privacy-safe requests with search and filters.
3. Login – donor/hospital/admin authentication (admin accounts are provisioned separately).
4. Register – donor or hospital account registration.
5. About Us – portal purpose and safety note.
6. Contact Us – portal support guidance.

## Donor portal (8)
7. Donor Dashboard – profile, preliminary eligibility and match overview.
8. My Profile – profile create/update and photo upload.
9. Edit Profile – shared profile editor.
10. Availability – update availability.
11. Blood Requests / Matches – view own matches and accept/decline.
12. Match Details – shared match detail workflow.
13. My Donations – verified donation history.
14. Notifications – read and mark notifications.

## Hospital portal (12)
15. Hospital Dashboard – profile verification and request summary.
16. Hospital Profile – create/update hospital details.
17. Edit Hospital Profile – shared profile editor.
18. Upload Licence – upload PDF licence.
19. Create Blood Request – create a future-dated request.
20. Manage Requests – view, generate matches and cancel own requests.
21. Request Details – shared request management view.
22. Matched Donors – ranked anonymised results, audited contact reveal after acceptance, donation verification.
23. Donation Management – shared accepted-match verification workflow.
24. Blood Inventory – view and update hospital inventory.
25. Donation History – hospital donation records.
26. Notifications – read and mark hospital notifications.

## Admin portal (12)
27. Admin Dashboard – stats, analytics and recent activities.
28. Manage Donors – search and block/unblock donor accounts.
29. Manage Hospitals – search, verification state, trust score and account block/unblock.
30. Hospital Verification – view licence PDF and approve/reject pending hospitals.
31. Manage Blood Requests – filter and cancel requests.
32. Manage Donations – view donation records.
33. Blood Inventory – view all hospital inventory.
34. Manage Cities – create and activate/deactivate cities.
35. System Settings – configure cooldown and Top-N settings.
36. Reports – download CSV exports.
37. Audit Logs – review audit records.
38. Notifications – displays recent system activity because the supplied backend does not expose admin notifications.

## Backend route mapping
- Authentication: `/api/auth/*`
- Public: `/api/public/*`
- Donor: `/api/donors/*`
- Hospital: `/api/hospitals/*`
- Blood requests: `/api/blood-requests/*`
- Matches: `/api/request-matches/*`
- Donations: `/api/donations/*`
- Inventory: `/api/inventory/*`
- Notifications: `/api/notifications/*`
- Admin: `/api/admin/*`

A page route being present does not by itself prove that the corresponding workflow passed testing. Verify each route against the backend and MongoDB using the testing sheet.
