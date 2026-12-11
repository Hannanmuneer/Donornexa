
import { useEffect, useMemo, useState } from "react";
import {
  Droplet,
  Award,
  Building2,
  CalendarDays,
  MapPin,
  RefreshCw,
  Search,
  Trophy,
  HeartHandshake,
  CheckCircle2,
  Clock3
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./Donations.module.css";

export default function Donations() {
  const [donations, setDonations] = useState([]);
  const [badges, setBadges] = useState([]);
  const [totalDonations, setTotalDonations] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadDonations = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/donations/my-history");
      const data = response.data;

      setDonations(data.donations || []);
      setBadges(data.badges || []);
      setTotalDonations(data.totalDonations ?? data.count ?? 0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDonations();
  }, []);

  const totalUnits = useMemo(
    () => donations.reduce((total, donation) => total + Number(donation.units || 0), 0),
    [donations]
  );

  const earnedBadges = badges.filter((badge) => badge.earned).length;

  const filteredDonations = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return donations;

    return donations.filter((donation) => {
      const hospital = donation.hospitalId?.hospitalName || "";
      const bloodGroup = donation.matchId?.requestId?.bloodGroup || "";
      const ward = donation.matchId?.requestId?.ward || "";
      const urgency = donation.matchId?.requestId?.urgency || "";

      return [hospital, bloodGroup, ward, urgency]
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [donations, search]);

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="My Donations"
        subtitle="View your completed donation history and earned milestones."
        action={
          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => loadDonations(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spin : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        }
      />

      {error && <Alert>{error}</Alert>}

      {/* Donation Statistics */}
      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Total Donations</span>
            <h3>{totalDonations}</h3>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blueIcon}`}>
            <HeartHandshake size={21} />
          </div>
          <div>
            <span>Total Units Donated</span>
            <h3>{totalUnits}</h3>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.goldIcon}`}>
            <Award size={21} />
          </div>
          <div>
            <span>Badges Earned</span>
            <h3>{earnedBadges} / {badges.length}</h3>
          </div>
        </div>
      </section>

      {/* Donation Milestones */}
      <section className={styles.badgeSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Donation Milestones</h2>
            <p>Your achievements based on completed donations.</p>
          </div>
          <Trophy size={21} className={styles.trophyIcon} />
        </div>

        {badges.length > 0 ? (
          <div className={styles.badgeGrid}>
            {badges.map((badge) => (
              <div
                className={`${styles.badgeCard} ${
                  badge.earned ? styles.badgeEarned : styles.badgeLocked
                }`}
                key={badge.count}
              >
                <div className={styles.badgeIcon}>
                  {badge.earned ? (
                    <Award size={23} />
                  ) : (
                    <Clock3 size={23} />
                  )}
                </div>

                <div className={styles.badgeInfo}>
                  <h3>{badge.name}</h3>
                  <p>{badge.count} {badge.count === 1 ? "donation" : "donations"}</p>
                </div>

                <span className={styles.badgeStatus}>
                  {badge.earned ? (
                    <>
                      <CheckCircle2 size={13} />
                      Earned
                    </>
                  ) : (
                    "Locked"
                  )}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.noBadges}>No donation milestones available.</p>
        )}
      </section>

      {/* Donation History */}
      <section className={styles.historySection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Donation History</h2>
            <p>Records of donations verified by hospitals.</p>
          </div>
          <span className={styles.recordCount}>
            {donations.length} Records
          </span>
        </div>

        <div className={styles.searchBox}>
          <Search size={17} />
          <input
            type="search"
            placeholder="Search hospital, blood group or ward..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {donations.length === 0 ? (
          <div className={styles.emptyWrapper}>
            <EmptyState
              title="No donations recorded yet"
              description="Your completed donations will appear here after hospital verification."
            />
          </div>
        ) : filteredDonations.length === 0 ? (
          <div className={styles.emptyWrapper}>
            <EmptyState
              title="No matching records"
              description="Try searching with another hospital name, blood group or ward."
            />
          </div>
        ) : (
          <div className={styles.historyList}>
            {filteredDonations.map((donation) => {
              const hospital = donation.hospitalId || {};
              const request = donation.matchId?.requestId || {};

              return (
                <article
                  className={styles.donationCard}
                  key={donation._id}
                >
                  <div className={styles.donationMain}>
                    <div className={styles.donationIcon}>
                      <Droplet size={22} />
                    </div>

                    <div className={styles.donationDetails}>
                      <div className={styles.donationTitle}>
                        <h3>{hospital.hospitalName || "Hospital"}</h3>
                        <span className={styles.completedBadge}>
                          <CheckCircle2 size={13} />
                          Verified
                        </span>
                      </div>

                      <div className={styles.metaInfo}>
                        <span>
                          <Droplet size={14} />
                          {request.bloodGroup || "—"}
                        </span>

                        <span>
                          <MapPin size={14} />
                          {request.ward || "Ward not specified"}
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          {formatDate(donation.donatedOn)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.donationSide}>
                    <span>Units Donated</span>
                    <strong>{donation.units || 0}</strong>
                    <small>
                      {request.urgency || "Standard"} request
                    </small>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
