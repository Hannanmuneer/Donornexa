
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Droplet,
  HeartPulse,
  MapPin,
  UserRound,
  Users,
  Weight
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import StatusBadge from "../../components/common/StatusBadge";

import {
  getErrorMessage,
  formatDate
} from "../../utils/format";

import styles from "./DonorDashboard.module.css";

export default function DonorDashboard() {
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [profileResult, matchesResult] = await Promise.allSettled([
          api.get("/donors/profile"),
          api.get("/request-matches/my-matches")
        ]);

        if (profileResult.status === "fulfilled") {
          setProfile(profileResult.value.data.donor);
          setEligibility(profileResult.value.data.eligibility || null);
        } else if (profileResult.reason?.response?.status !== 404) {
          setError(getErrorMessage(profileResult.reason));
        }

        if (matchesResult.status === "fulfilled") {
          setMatches(matchesResult.value.data.matches || []);
        } else if (matchesResult.reason?.response?.status !== 404) {
          setError((previous) =>
            previous || getErrorMessage(matchesResult.reason)
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <Loader label="Loading donor dashboard..." />;
  }

  const recentMatches = matches.slice(0, 5);

  return (
    <div className={styles.page}>
      <PageHeader
        title="Donor Dashboard"
        subtitle="Manage your donor profile and keep track of matching activity."
      />

      {error && <Alert>{error}</Alert>}

      {!profile ? (
        <section className={styles.onboardingCard}>
          <div className={styles.onboardingIcon}>
            <UserRound size={28} />
          </div>

          <div className={styles.onboardingContent}>
            <h2>Complete your donor profile</h2>
            <p>
              Add your blood group and personal information to access
              donor matching features.
            </p>

            <Link to="/donor/profile" className={styles.primaryButton}>
              Complete profile
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className={styles.welcomeCard}>
            <div>
              <span className={styles.welcomeLabel}>DONOR OVERVIEW</span>
              <h2>Welcome, {profile.fullName || "Donor"}</h2>
              <p>
                Here is an overview of your donor profile and current activity.
              </p>
            </div>

            <div className={styles.bloodGroupBadge}>
              <Droplet size={23} />
              <span>{profile.bloodGroup || "—"}</span>
              <small>Blood Group</small>
            </div>
          </section>

          <section className={styles.statsGrid}>
            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.bloodIcon}`}>
                <Droplet size={21} />
              </div>
              <div>
                <span>Blood Group</span>
                <strong>{profile.bloodGroup || "—"}</strong>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.availabilityIcon}`}>
                <Activity size={21} />
              </div>
              <div>
                <span>Availability</span>
                <strong className={profile.availability ? styles.activeText : styles.inactiveText}>
                  {profile.availability ? "Available" : "Unavailable"}
                </strong>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.matchIcon}`}>
                <Users size={21} />
              </div>
              <div>
                <span>Matching Requests</span>
                <strong>{matches.length}</strong>
              </div>
            </article>
          </section>

          <section className={styles.contentGrid}>
            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div className={styles.panelTitle}>
                  <div className={styles.headingIcon}>
                    <HeartPulse size={19} />
                  </div>
                  <div>
                    <h2>Eligibility Overview</h2>
                    <p>Current preliminary eligibility status</p>
                  </div>
                </div>

                <StatusBadge
                  value={
                    eligibility?.eligible
                      ? "Preliminary eligible"
                      : "Review required"
                  }
                />
              </div>

              <div className={styles.eligibilityContent}>
                <div
                  className={`${styles.eligibilityStatus} ${
                    eligibility?.eligible
                      ? styles.eligible
                      : styles.review
                  }`}
                >
                  {eligibility?.eligible ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Clock3 size={22} />
                  )}

                  <div>
                    <strong>
                      {eligibility?.eligible
                        ? "Preliminary checks passed"
                        : "Eligibility needs attention"}
                    </strong>
                    <p>
                      {eligibility?.eligible
                        ? "Your current profile meets the portal's preliminary software checks."
                        : (eligibility?.reasons || [
                            "Complete your profile to view your eligibility status."
                          ]).join(" · ")}
                    </p>
                  </div>
                </div>

                {eligibility?.eligibleAgainOn && (
                  <div className={styles.eligibleDate}>
                    <CalendarClock size={19} />
                    <div>
                      <span>Eligible again on</span>
                      <strong>
                        {formatDate(eligibility.eligibleAgainOn)}
                      </strong>
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.panelFooter}>
                <Link to="/donor/availability" className={styles.secondaryButton}>
                  Manage availability
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>

            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div className={styles.panelTitle}>
                  <div className={styles.headingIcon}>
                    <UserRound size={19} />
                  </div>
                  <div>
                    <h2>Profile Summary</h2>
                    <p>Your registered donor information</p>
                  </div>
                </div>

                <Link to="/donor/profile" className={styles.textLink}>
                  Edit profile
                </Link>
              </div>

              <div className={styles.profileDetails}>
                <div className={styles.detailRow}>
                  <span>
                    <MapPin size={16} />
                    City
                  </span>
                  <strong>{profile.city?.name || "—"}</strong>
                </div>

                <div className={styles.detailRow}>
                  <span>
                    <CalendarClock size={16} />
                    Last Donation
                  </span>
                  <strong>
                    {profile.lastDonationDate
                      ? formatDate(profile.lastDonationDate)
                      : "No record"}
                  </strong>
                </div>

                <div className={styles.detailRow}>
                  <span>
                    <Weight size={16} />
                    Weight
                  </span>
                  <strong>
                    {profile.weight ? `${profile.weight} kg` : "—"}
                  </strong>
                </div>
              </div>

              <div className={styles.panelFooter}>
                <Link to="/donor/profile" className={styles.secondaryButton}>
                  View full profile
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          </section>
        </>
      )}

      <section className={styles.panel}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Recent Matching Requests</h2>
            <p>Latest requests matched with your donor profile.</p>
          </div>

          <Link to="/donor/matches" className={styles.textLink}>
            View all
            <ArrowRight size={15} />
          </Link>
        </div>

        {recentMatches.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <InboxIcon />
            </div>
            <h3>No matching requests yet</h3>
            <p>
              Matching requests will appear here when they are available
              for your donor profile.
            </p>
          </div>
        ) : (
          <div className={styles.matchList}>
            {recentMatches.map((match) => (
              <article className={styles.matchItem} key={match._id}>
                <div className={styles.matchBloodGroup}>
                  <Droplet size={18} />
                  <strong>
                    {match.requestId?.bloodGroup || "—"}
                  </strong>
                </div>

                <div className={styles.matchDetails}>
                  <strong>
                    {match.requestId?.hospitalId?.hospitalName ||
                      "Hospital request"}
                  </strong>
                  <span>
                    {match.requestId?.urgency || "Normal"} urgency
                  </span>
                </div>

                <StatusBadge value={match.status} />
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.quickLinks}>
        <Link to="/donor/matches" className={styles.quickLink}>
          <div className={`${styles.quickIcon} ${styles.quickRed}`}>
            <HeartPulse size={20} />
          </div>
          <div>
            <strong>Matching Requests</strong>
            <span>View and respond to matches</span>
          </div>
          <ArrowRight size={18} />
        </Link>

        <Link to="/donor/donations" className={styles.quickLink}>
          <div className={`${styles.quickIcon} ${styles.quickBlue}`}>
            <Droplet size={20} />
          </div>
          <div>
            <strong>Donation History</strong>
            <span>Review your donation records</span>
          </div>
          <ArrowRight size={18} />
        </Link>

        <Link to="/donor/notifications" className={styles.quickLink}>
          <div className={`${styles.quickIcon} ${styles.quickGreen}`}>
            <Activity size={20} />
          </div>
          <div>
            <strong>Notifications</strong>
            <span>Check your latest updates</span>
          </div>
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}

function InboxIcon() {
  return <Activity size={23} />;
}
