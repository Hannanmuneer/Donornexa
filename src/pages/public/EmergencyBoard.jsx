
import { useMemo, useState } from "react";
import {
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  Droplet,
  AlertCircle,
  X,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";

import styles from "./EmergencyBoard.module.css";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const urgencyLevels = ["Critical", "Urgent", "Normal"];

function getRemainingTime(seconds) {
  const remaining = Math.max(0, Number(seconds || 0));

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;

  return `${minutes}m remaining`;
}

function EmergencyCard({ request }) {
  const urgency = String(request.urgency || "Normal").toLowerCase();

  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <div className={styles.bloodGroup}>
          <span className={styles.dropIcon}>
            <Droplet size={18} />
          </span>

          <div>
            <span className={styles.fieldLabel}>Blood group</span>
            <strong>{request.bloodGroup || "—"}</strong>
          </div>
        </div>

        <span className={`${styles.urgency} ${styles[urgency] || ""}`}>
          <i />
          {request.urgency || "Normal"}
        </span>
      </div>

      <div className={styles.cardDivider} />

      <div className={styles.location}>
        <span className={styles.detailIcon}>
          <MapPin size={17} />
        </span>

        <div>
          <span className={styles.fieldLabel}>Required location</span>
          <strong>
            {request.city || "City unavailable"}
            {request.province ? `, ${request.province}` : ""}
          </strong>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.timeInfo}>
          <Clock3 size={16} />
          <span>{getRemainingTime(request.countdownSeconds)}</span>
        </div>

        <span className={styles.publicTag}>
          <AlertCircle size={14} />
          Emergency
        </span>
      </div>
    </article>
  );
}

export default function EmergencyBoard({
  data = [],
  cities = [],
  loading,
  error,
}) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [city, setCity] = useState("");
  const [urgency, setUrgency] = useState("");

  const rows = useMemo(() => {
    const search = q.trim().toLowerCase();

    return data.filter((item) => {
      const matchesGroup = !group || item.bloodGroup === group;
      const matchesCity = !city || item.city === city;
      const matchesUrgency = !urgency || item.urgency === urgency;

      const searchableText = [
        item.city,
        item.province,
        item.bloodGroup,
        item.urgency,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesGroup &&
        matchesCity &&
        matchesUrgency &&
        (!search || searchableText.includes(search))
      );
    });
  }, [data, group, city, urgency, q]);

  const criticalCount = rows.filter(
    (item) => item.urgency === "Critical"
  ).length;

  const urgentCount = rows.filter(
    (item) => item.urgency === "Urgent"
  ).length;

  const hasFilters = Boolean(q || group || city || urgency);

  const clearFilters = () => {
    setQ("");
    setGroup("");
    setCity("");
    setUrgency("");
  };

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <span />
            LIVE EMERGENCY NETWORK
          </span>

          <h1>
            Active Blood
            <br />
            <span>Emergencies</span>
          </h1>

          <p>
            Find active blood requests from verified hospitals and explore
            where support is urgently needed.
          </p>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroImage} />
          <div className={styles.imageOverlay} />

          <div className={styles.heroVisualText}>
            <span>ONE COMMUNITY</span>
            <strong>Every donation can make a difference.</strong>
          </div>
        </div>
      </section>

      <section className={styles.content}>
        <div className={styles.headingRow}>
          <div>
            <span className={styles.sectionEyebrow}>
              EMERGENCY DIRECTORY
            </span>

            <h2>Current blood requests</h2>

            <p>
              Explore requests using blood group, city and urgency filters.
            </p>
          </div>

          <div className={styles.requestCount}>
            <strong>{loading ? "—" : rows.length}</strong>
            <span>Matching requests</span>
          </div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon}>
              <Droplet size={19} />
            </span>

            <div>
              <strong>{loading ? "—" : data.length}</strong>
              <span>Active requests</span>
            </div>
          </div>

          <div className={styles.summaryCard}>
            <span className={`${styles.summaryIcon} ${styles.redIcon}`}>
              <AlertCircle size={19} />
            </span>

            <div>
              <strong>{loading ? "—" : criticalCount}</strong>
              <span>Critical requests</span>
            </div>
          </div>

          <div className={styles.summaryCard}>
            <span className={`${styles.summaryIcon} ${styles.amberIcon}`}>
              <Clock3 size={19} />
            </span>

            <div>
              <strong>{loading ? "—" : urgentCount}</strong>
              <span>Urgent requests</span>
            </div>
          </div>
        </div>

        <div className={styles.filterPanel}>
          <div className={styles.filterHeading}>
            <div>
              <SlidersHorizontal size={18} />
              <strong>Find an emergency</strong>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className={styles.clearButton}
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>

          <div className={styles.filters}>
            <label className={styles.searchBox}>
              <Search size={18} />

              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Search city or blood group..."
                aria-label="Search emergencies"
              />
            </label>

            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              aria-label="Filter by blood group"
            >
              <option value="">All blood groups</option>

              {bloodGroups.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={city}
              onChange={(event) => setCity(event.target.value)}
              aria-label="Filter by city"
            >
              <option value="">All cities</option>

              {cities.map((item) => (
                <option key={item._id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              value={urgency}
              onChange={(event) => setUrgency(event.target.value)}
              aria-label="Filter by urgency"
            >
              <option value="">All urgency levels</option>

              {urgencyLevels.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <Alert>{error}</Alert>}

        <div className={styles.resultsHeading}>
          <div>
            <h3>Emergency requests</h3>

            <span>
              {loading
                ? "Loading requests..."
                : `Showing ${rows.length} of ${data.length} requests`}
            </span>
          </div>

          <div className={styles.verifiedLabel}>
            <span />
            Verified hospital requests
          </div>
        </div>

        {loading ? (
          <div className={styles.loadingArea}>
            <Loader label="Loading active emergencies..." />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.emptyArea}>
            <EmptyState />

            {hasFilters && (
              <button
                className={styles.resetButton}
                onClick={clearFilters}
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className={styles.grid}>
            {rows.map((item) => (
              <EmergencyCard
                key={item.requestId}
                request={item}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
