
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  ClipboardList,
  Droplet,
  FileCheck2,
  PlusCircle,
  Activity,
  CheckCircle2,
  Clock3,
  ArrowRight,
  MapPin,
  CalendarDays,
  TrendingUp
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./HospitalDashboard.module.css";

export default function HospitalDashboard() {
  const [hospital, setHospital] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/hospitals/profile"),
          api.get("/blood-requests/my-requests")
        ]);

        if (!active) return;

        const [hospitalResult, requestResult] = results;

        if (hospitalResult.status === "fulfilled") {
          setHospital(hospitalResult.value.data.hospital || null);
        } else if (hospitalResult.reason?.response?.status !== 404) {
          setError(getErrorMessage(hospitalResult.reason));
        }

        if (requestResult.status === "fulfilled") {
          const rows = requestResult.value.data.bloodRequests || [];
          setRequests(Array.isArray(rows) ? rows : []);
        } else if (requestResult.reason?.response?.status !== 404) {
          setError((previous) =>
            previous || getErrorMessage(requestResult.reason)
          );
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading hospital dashboard..." />;
  }

  const pending = !hospital || hospital.verificationStatus !== "approved";

  const activeRequests = requests.filter((request) =>
    ["open", "partially_fulfilled"].includes(request.status)
  ).length;

  const fulfilledRequests = requests.filter(
    (request) => request.status === "fulfilled"
  ).length;

  const stats = [
    {
      label: "Total Requests",
      value: requests.length,
      icon: ClipboardList,
      color: "navy",
      description: "All submitted requests"
    },
    {
      label: "Active Requests",
      value: activeRequests,
      icon: Activity,
      color: "blue",
      description: "Currently in progress"
    },
    {
      label: "Fulfilled Requests",
      value: fulfilledRequests,
      icon: CheckCircle2,
      color: "green",
      description: "Successfully fulfilled"
    }
  ];

  const quickLinks = [
    {
      title: "Create Blood Request",
      description: "Submit a new blood requirement",
      icon: PlusCircle,
      path: "/hospital/create-request",
      color: "red"
    },
    {
      title: "Matched Donors",
      description: "View your matched donors",
      icon: ClipboardList,
      path: "/hospital/matched-donors",
      color: "blue"
    },
    {
      title: "Blood Inventory",
      description: "Manage available blood units",
      icon: Droplet,
      path: "/hospital/inventory",
      color: "green"
    },
    {
      title: "Donation History",
      description: "Review completed donations",
      icon: FileCheck2,
      path: "/hospital/donation-history",
      color: "purple"
    }
  ];

  return (
    <div className={styles.dashboard}>
      <PageHeader
        title="Hospital Dashboard"
        subtitle="Manage blood requests, matched donors and hospital activities."
      />

      {error && (
        <div className={styles.errorMessage}>
          <Alert>{error}</Alert>
        </div>
      )}

      {!hospital ? (
        <section className={styles.onboarding}>
          <div className={styles.onboardingIcon}>
            <Building2 size={30} />
          </div>

          <div className={styles.onboardingContent}>
            <span className={styles.eyebrow}>GET STARTED</span>
            <h2>Complete your hospital profile</h2>
            <p>
              Set up your hospital information before uploading your licence
              and requesting donor matches.
            </p>

            <Link to="/hospital/profile" className={styles.primaryButton}>
              Complete Hospital Profile
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className={styles.welcomeSection}>
            <div className={styles.welcomeContent}>
              <span className={styles.eyebrow}>HOSPITAL WORKSPACE</span>
              <h2>Welcome back, {hospital.hospitalName}</h2>
              <p>
                Here's an overview of your hospital's blood coordination
                activities.
              </p>

              <div className={styles.locationInfo}>
                <MapPin size={15} />
                <span>
                  {hospital.city?.name || "City not available"}
                  {hospital.city?.province
                    ? `, ${hospital.city.province}`
                    : ""}
                </span>
              </div>
            </div>

            <div className={styles.welcomeIcon}>
              <Building2 size={35} />
            </div>
          </section>

          <section className={styles.verificationCard}>
            <div className={styles.verificationInfo}>
              <div className={styles.verificationIcon}>
                <FileCheck2 size={21} />
              </div>

              <div>
                <h3>Hospital Verification</h3>
                <p>
                  {hospital.verificationStatus === "approved"
                    ? "Your hospital is verified and approved."
                    : hospital.verificationStatus === "rejected"
                    ? "Your hospital verification was rejected. Review your licence."
                    : "Your hospital is waiting for administrator verification."}
                </p>
              </div>
            </div>

            <div className={styles.verificationActions}>
              <StatusBadge value={hospital.verificationStatus} />

              {hospital.verificationStatus !== "approved" && (
                <Link to="/hospital/licence" className={styles.secondaryButton}>
                  Upload / Review Licence
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </section>

          {pending && (
            <div className={styles.pendingNotice}>
              <Clock3 size={18} />
              <p>
                Your hospital must be approved by an administrator before
                creating blood requests or updating inventory.
              </p>
            </div>
          )}

          <section className={styles.statsGrid}>
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className={styles.statCard} key={stat.label}>
                  <div className={styles.statTop}>
                    <div className={`${styles.statIcon} ${styles[stat.color]}`}>
                      <Icon size={21} />
                    </div>
                    <TrendingUp size={17} className={styles.statTrend} />
                  </div>

                  <div className={styles.statValue}>{stat.value}</div>
                  <h3>{stat.label}</h3>
                  <p>{stat.description}</p>
                </article>
              );
            })}
          </section>
        </>
      )}

      <section className={styles.requestsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.eyebrow}>ACTIVITY OVERVIEW</span>
            <h2>Recent Blood Requests</h2>
            <p>Keep track of your latest blood requirements.</p>
          </div>

          <Link to="/hospital/requests" className={styles.viewAll}>
            View all requests
            <ArrowRight size={16} />
          </Link>
        </div>

        {requests.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <Droplet size={26} />
            </div>
            <h3>No blood requests yet</h3>
            <p>
              Your submitted blood requests will appear here.
            </p>
          </div>
        ) : (
          <div className={styles.requestList}>
            {requests.slice(0, 6).map((request) => (
              <article className={styles.requestCard} key={request._id}>
                <div className={styles.requestBloodIcon}>
                  <Droplet size={22} />
                </div>

                <div className={styles.requestDetails}>
                  <h3>
                    {request.bloodGroup} Blood
                    <span>{request.unitsNeeded} Units</span>
                  </h3>

                  <div className={styles.requestMeta}>
                    <span>
                      <Activity size={14} />
                      {request.urgency}
                    </span>

                    <span>
                      <CalendarDays size={14} />
                      {formatDate(request.requiredBy)}
                    </span>
                  </div>
                </div>

                <div className={styles.requestStatus}>
                  <StatusBadge value={request.status} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.quickLinksSection}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.eyebrow}>QUICK ACCESS</span>
            <h2>Hospital Services</h2>
            <p>Access your frequently used hospital features.</p>
          </div>
        </div>

        <div className={styles.quickLinksGrid}>
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.path}
                className={styles.quickLinkCard}
                key={item.path}
              >
                <div className={`${styles.quickLinkIcon} ${styles[item.color]}`}>
                  <Icon size={23} />
                </div>

                <div className={styles.quickLinkText}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <ArrowRight size={18} className={styles.quickArrow} />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
