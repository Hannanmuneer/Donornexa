
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Clock3,
  MapPin,
  Search,
  Users,
  Activity,
  Droplet,
  HeartHandshake,
  ShieldCheck,
  HeartPulse,
  ChevronRight
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getPublicCities,
  getPublicEmergencies,
  getPublicStatistics
} from "../../services/publicApi";

import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import styles from "./Home.module.css";

function countdown(seconds) {
  const total = Math.max(0, Number(seconds) || 0);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);

  if (hours > 0) return `${hours}h ${minutes}m left`;
  if (minutes > 0) return `${minutes}m left`;

  return "Due now";
}

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Home() {
  const [stats, setStats] = useState({});
  const [emergencies, setEmergencies] = useState([]);
  const [cities, setCities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [blood, setBlood] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    let alive = true;

    Promise.allSettled([
      getPublicStatistics(),
      getPublicEmergencies(),
      getPublicCities()
    ])
      .then((results) => {
        if (!alive) return;

        const [statisticsResult, emergenciesResult, citiesResult] = results;

        if (statisticsResult.status === "fulfilled") {
          setStats(statisticsResult.value.statistics || {});
        }

        if (emergenciesResult.status === "fulfilled") {
          setEmergencies(emergenciesResult.value.emergencies || []);
        }

        if (citiesResult.status === "fulfilled") {
          setCities(citiesResult.value.cities || []);
        }

        if (results.some((result) => result.status === "rejected")) {
          setError(
            "Some live information could not be loaded. Please check the backend connection."
          );
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const filteredEmergencies = useMemo(() => {
    return emergencies.filter((item) => {
      const matchesBlood = !blood || item.bloodGroup === blood;
      const matchesCity = !city || item.city === city;

      const searchableText =
        `${item.city || ""} ${item.province || ""} ${item.bloodGroup || ""}`.toLowerCase();

      const matchesSearch = searchableText.includes(search.toLowerCase());

      return matchesBlood && matchesCity && matchesSearch;
    });
  }, [emergencies, blood, city, search]);

  const clearFilters = () => {
    setSearch("");
    setBlood("");
    setCity("");
  };

  return (
    <main className={styles.page}>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            SMART EMERGENCY BLOOD-DONOR COORDINATION
          </span>

          <h1>
            Your blood can
            <br />
            be someone's
            <br />
            <em>second chance.</em>
          </h1>

          <p className={styles.heroDescription}>
            A smarter way to connect volunteer blood donors with verified
            hospitals. Find urgent requests, respond when needed, and become
            part of a caring community.
          </p>

          <div className={styles.heroActions}>
            <Link to="/register" className={styles.primaryButton}>
              Become a donor
              <ArrowRight size={18} />
            </Link>

            <Link to="/emergencies" className={styles.secondaryButton}>
              Explore emergencies
            </Link>
          </div>

          <div className={styles.heroTrust}>
            <ShieldCheck size={18} />
            <span>Coordinated requests from verified hospitals</span>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <img
            src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=85"
            alt="Blood donation medical supplies"
          />

          <div className={styles.imageOverlay} />

          <div className={styles.imageBadge}>
            <span className={styles.badgeIcon}>
              <HeartHandshake size={23} />
            </span>

            <div>
              <strong>Every donor matters</strong>
              <small>Be part of the connection</small>
            </div>
          </div>

          <div className={styles.imageCorner}>
            <HeartPulse size={20} />
            <span>Donate with purpose</span>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className={styles.statsSection}>
        <div className={styles.statsHeading}>
          <span className={styles.eyebrow}>OUR COMMUNITY</span>
          <h2>Making connections count</h2>
        </div>

        <div className={styles.statsGrid}>
          <article className={styles.statCard}>
            <span className={styles.statIcon}>
              <Activity size={23} />
            </span>
            <div>
              <strong>{stats.activeRequests ?? "—"}</strong>
              <small>Active requests</small>
            </div>
          </article>

          <article className={styles.statCard}>
            <span className={styles.statIcon}>
              <Users size={23} />
            </span>
            <div>
              <strong>{stats.registeredDonors ?? "—"}</strong>
              <small>Registered donors</small>
            </div>
          </article>

          <article className={styles.statCard}>
            <span className={styles.statIcon}>
              <Droplet size={23} />
            </span>
            <div>
              <strong>{stats.unitsFulfilled ?? "—"}</strong>
              <small>Units fulfilled</small>
            </div>
          </article>
        </div>
      </section>

      {/* Emergency Board */}
      <section className={styles.emergencySection}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.eyebrow}>LIVE EMERGENCY BOARD</span>
            <h2>Requests that need attention</h2>
            <p>
              Explore active blood requests shared by verified hospitals.
            </p>
          </div>

          <Link to="/emergencies" className={styles.viewAll}>
            View all requests
            <ArrowRight size={17} />
          </Link>
        </div>

        {error && (
          <div className={styles.alertWrapper}>
            <Alert type="info">{error}</Alert>
          </div>
        )}

        <div className={styles.filterPanel}>
          <label className={styles.searchBox}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by city or blood group..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <select
            value={blood}
            onChange={(event) => setBlood(event.target.value)}
            aria-label="Filter by blood group"
          >
            <option value="">All blood groups</option>
            {bloodGroups.map((group) => (
              <option key={group} value={group}>
                {group}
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
              <option key={item._id || item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          {(search || blood || city) && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={clearFilters}
            >
              Clear
            </button>
          )}
        </div>

        {!loading && !error && (
          <div className={styles.resultsInfo}>
            Showing {Math.min(filteredEmergencies.length, 6)} of{" "}
            {filteredEmergencies.length} matching requests
          </div>
        )}

        {loading ? (
          <Loader label="Loading live emergencies..." />
        ) : filteredEmergencies.length === 0 ? (
          <div className={styles.emptyState}>
            <span>
              <Search size={26} />
            </span>
            <h3>No matching requests found</h3>
            <p>Try changing your search or clearing the selected filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className={styles.emergencyGrid}>
            {filteredEmergencies.slice(0, 6).map((item) => {
              const urgency = String(item.urgency || "normal").toLowerCase();

              return (
                <article
                  className={styles.emergencyCard}
                  key={item.requestId}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.bloodGroup}>
                      {item.bloodGroup}
                    </div>

                    <span
                      className={`${styles.urgency} ${
                        styles[urgency] || styles.normal
                      }`}
                    >
                      {item.urgency || "Normal"}
                    </span>
                  </div>

                  <div className={styles.cardLocation}>
                    <MapPin size={17} />
                    <span>
                      {item.city}
                      {item.province ? `, ${item.province}` : ""}
                    </span>
                  </div>

                  <div className={styles.cardFooter}>
                    <span>
                      <Clock3 size={16} />
                      {countdown(item.countdownSeconds)}
                    </span>

                    <Link to="/emergencies" aria-label="View emergency requests">
                      <ChevronRight size={19} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && filteredEmergencies.length > 6 && (
          <div className={styles.moreRequests}>
            <Link to="/emergencies">
              Explore all {filteredEmergencies.length} requests
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>

      {/* Donor CTA */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaIcon}>
          <HeartHandshake size={34} />
        </div>

        <div className={styles.ctaContent}>
          <span className={styles.eyebrow}>BE PART OF THE COMMUNITY</span>
          <h2>Someone may need a donor like you.</h2>
          <p>
            Join DonorNexa and receive relevant blood donation requests
            through a coordinated platform.
          </p>
        </div>

        <Link to="/register" className={styles.ctaButton}>
          Register as donor
          <ArrowRight size={18} />
        </Link>
      </section>

    </main>
  );
}
