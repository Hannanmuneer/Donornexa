
import { useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  CheckCircle2,
  Clock3,
  Power,
  RefreshCw
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import { getErrorMessage } from "../../utils/format";

import styles from "./Availability.module.css";

export default function Availability() {
  const [available, setAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadAvailability = async () => {
      try {
        const response = await api.get("/donors/profile");
        const donor =
          response.data.donor ||
          response.data.profile ||
          response.data;

        if (active) {
          setAvailable(Boolean(donor.availability));
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAvailability();

    return () => {
      active = false;
    };
  }, []);

  const toggleAvailability = async () => {
    if (saving) return;

    const nextAvailability = !available;

    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await api.patch("/donors/availability", {
        availability: nextAvailability
      });

      setAvailable(nextAvailability);
      setMessage(
        response.data.message || "Availability updated successfully."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Donor Availability"
        subtitle="Manage whether you want to receive blood donation requests."
      />

      {error && <Alert>{error}</Alert>}

      {message && <Alert type="success">{message}</Alert>}

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={`${styles.statusIcon} ${available ? styles.activeIcon : styles.inactiveIcon}`}>
            {available ? <Bell size={23} /> : <BellOff size={23} />}
          </div>

          <div className={styles.statusInfo}>
            <span className={styles.eyebrow}>CURRENT STATUS</span>
            <h2>{available ? "Available" : "Unavailable"}</h2>
            <p>
              {available
                ? "Your profile can be considered for relevant blood requests."
                : "You will not receive new donor matches while availability is off."}
            </p>
          </div>

          <span
            className={`${styles.statusBadge} ${
              available ? styles.availableBadge : styles.unavailableBadge
            }`}
          >
            <span />
            {available ? "ON" : "OFF"}
          </span>
        </div>

        <div className={styles.divider} />

        <div className={styles.controlRow}>
          <div className={styles.controlText}>
            <h3>Donation Availability</h3>
            <p>
              Turn this setting on or off whenever your availability changes.
            </p>
          </div>

          <button
            type="button"
            className={`${styles.toggle} ${available ? styles.toggleOn : ""}`}
            onClick={toggleAvailability}
            disabled={saving}
            aria-label={`Turn availability ${available ? "off" : "on"}`}
            aria-pressed={available}
          >
            <span className={styles.toggleKnob} />
          </button>
        </div>

        {saving && (
          <div className={styles.savingMessage}>
            <RefreshCw size={15} className={styles.spin} />
            Updating availability...
          </div>
        )}
      </section>

      <section className={styles.infoGrid}>
        <div className={styles.infoCard}>
          <div className={styles.infoIcon}>
            <Power size={19} />
          </div>
          <div>
            <h3>When enabled</h3>
            <p>Your profile can appear in relevant donor matching results.</p>
          </div>
        </div>

        <div className={styles.infoCard}>
          <div className={styles.infoIcon}>
            <Clock3 size={19} />
          </div>
          <div>
            <h3>When disabled</h3>
            <p>Your profile will not be considered for new matching requests.</p>
          </div>
        </div>
      </section>

      <div className={styles.footerNote}>
        <CheckCircle2 size={17} />
        <span>You can change your availability at any time.</span>
      </div>
    </div>
  );
}
