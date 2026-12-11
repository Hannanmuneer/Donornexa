
import { Routes, Route, Navigate } from "react-router-dom";

import PublicLayout from "../components/layout/PublicLayout";
import PortalLayout from "../components/layout/PortalLayout";
import ProtectedRoute from "./ProtectedRoute";

// Public pages
import Home from "../pages/public/Home";
import ActiveEmergencies from "../pages/public/ActiveEmergencies";
import About from "../pages/public/About";
import Contact from "../pages/public/Contact";

// Authentication pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// Common components
import GenericDataPage from "../components/common/GenericDataPage";
import Notifications from "../pages/shared/Notifications";

// Authentication context
import { useAuth } from "../context/AuthContext";
import { ROLE_HOME } from "../utils/constants";

// Donor pages
import DonorDashboard from "../pages/donor/DonorDashboard";
import DonorProfile from "../pages/donor/DonorProfile";
import Availability from "../pages/donor/Availability";
import DonorMatches from "../pages/donor/DonorMatches";
import Donations from "../pages/donor/Donations";

// Hospital pages
import HospitalDashboard from "../pages/hospital/HospitalDashboard";
import HospitalProfile from "../pages/hospital/HospitalProfile";
import LicenceUpload from "../pages/hospital/LicenceUpload";
import CreateRequest from "../pages/hospital/CreateRequest";
import Inventory from "../pages/hospital/Inventory";
import HospitalRequests from "../pages/hospital/HospitalRequests";
import MatchedDonors from "../pages/hospital/MatchedDonors";
import DonationManagement from "../pages/hospital/DonationManagement";

// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminHospitals from "../pages/admin/AdminHospitals";
import AdminRequests from "../pages/admin/AdminRequests";
import AdminActivity from "../pages/admin/AdminActivity";
import AdminVerification from "../pages/admin/AdminVerification";
import AdminCities from "../pages/admin/AdminCities";
import AdminSettings from "../pages/admin/AdminSettings";
import AdminDonations from "../pages/admin/AdminDonations";
import AdminAuditLogs from "../pages/admin/AdminAuditLogs";
import Reports from "../pages/admin/Reports";

// Redirect authenticated users to their dashboard
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Navigate
      to={user ? ROLE_HOME[user.role] || "/" : "/"}
      replace
    />
  );
}

// Reusable data page
const Data = (props) => <GenericDataPage {...props} />;

export default function AppRoutes() {
  return (
    <Routes>

      {/* PUBLIC ROUTES */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="emergencies" element={<ActiveEmergencies />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>

      {/* AUTHENTICATED PORTAL ROUTES */}
      <Route element={<ProtectedRoute />}>
        <Route element={<PortalLayout />}>

          {/* DONOR ROUTES */}
          <Route element={<ProtectedRoute roles={["donor"]} />}>

            <Route
              path="donor/dashboard"
              element={<DonorDashboard />}
            />

            <Route
              path="donor/profile"
              element={<DonorProfile />}
            />

            <Route
              path="donor/edit-profile"
              element={<DonorProfile />}
            />

            <Route
              path="donor/availability"
              element={<Availability />}
            />

            <Route
              path="donor/matches"
              element={<DonorMatches />}
            />

            <Route
              path="donor/match-details"
              element={<DonorMatches />}
            />

            {/* My Donations */}
            <Route
              path="donor/donations"
              element={<Donations />}
            />

            <Route
              path="donor/notifications"
              element={<Notifications />}
            />

          </Route>

          {/* HOSPITAL ROUTES */}
          <Route element={<ProtectedRoute roles={["hospital"]} />}>

            <Route
              path="hospital/dashboard"
              element={<HospitalDashboard />}
            />

            <Route
              path="hospital/profile"
              element={<HospitalProfile />}
            />

            <Route
              path="hospital/edit-profile"
              element={<HospitalProfile />}
            />

            <Route
              path="hospital/licence"
              element={<LicenceUpload />}
            />

            <Route
              path="hospital/create-request"
              element={<CreateRequest />}
            />

            <Route
              path="hospital/requests"
              element={<HospitalRequests />}
            />

            <Route
              path="hospital/request-details"
              element={<HospitalRequests />}
            />

            {/* Matched Donors */}
            <Route
              path="hospital/matched-donors"
              element={<MatchedDonors />}
            />

            {/* Donation Management */}
            <Route
              path="hospital/donation-management"
              element={<DonationManagement />}
            />

            <Route
              path="hospital/inventory"
              element={<Inventory />}
            />

            {/* Donation History */}
            <Route
              path="hospital/donation-history"
              element={
                <Data
                  title="Donation History"
                  endpoint="/donations/hospital-history"
                  columns={[
                    "donatedOn",
                    "units",
                    "donorId.bloodGroup",
                    "verifiedBy.name"
                  ]}
                />
              }
            />

            <Route
              path="hospital/notifications"
              element={<Notifications />}
            />

          </Route>

          {/* ADMIN ROUTES */}
          <Route element={<ProtectedRoute roles={["admin"]} />}>

            <Route
              path="admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="admin/donors"
              element={<AdminUsers role="donor" />}
            />

            <Route
              path="admin/hospitals"
              element={<AdminHospitals />}
            />

            <Route
              path="admin/verification"
              element={<AdminVerification />}
            />

            <Route
              path="admin/requests"
              element={<AdminRequests />}
            />

            <Route
              path="admin/donations"
              element={<AdminDonations />}
            />

            <Route
              path="admin/inventory"
              element={
                <Data
                  title="Blood Inventory"
                  endpoint="/admin/inventory"
                  columns={[
                    "hospitalId.hospitalName",
                    "bloodGroup",
                    "unitsAvailable",
                    "updatedAt"
                  ]}
                />
              }
            />

            <Route
              path="admin/cities"
              element={<AdminCities />}
            />

            <Route
              path="admin/settings"
              element={<AdminSettings />}
            />

            <Route
              path="admin/reports"
              element={<Reports />}
            />

            <Route
              path="admin/audit-logs"
              element={<AdminAuditLogs />}
            />

            <Route
              path="admin/notifications"
              element={<AdminActivity />}
            />

          </Route>

        </Route>
      </Route>

      {/* UNKNOWN ROUTES */}
      <Route
        path="*"
        element={<HomeRedirect />}
      />

    </Routes>
  );
}
