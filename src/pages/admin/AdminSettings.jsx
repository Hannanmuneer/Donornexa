
import { useEffect, useState } from "react";
import {
  Settings,
  Clock3,
  Bell,
  Save,
  RefreshCw,
  RotateCcw
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import { getErrorMessage } from "../../utils/format";

import styles from "./AdminSettings.module.css";

export default function AdminSettings() {
  const [data, setData] = useState({
    donationCooldownDays: 90,
    topNotificationCount: 10
  });

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await api.get("/admin/settings");

        setData((current) => ({
          ...current,
          ...(response.data.settings || {})
        }));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setData((current) => ({
      ...current,
      [name]: value
    }));

    setError("");
    setSuccess("");
  };

  const resetDefaults = () => {
    setData({
      donationCooldownDays: 90,
      topNotificationCount: 10
    });

    setError("");
    setSuccess("");
  };

  const save = async (event) => {
    event.preventDefault();

    const cooldown = Number(data.donationCooldownDays);
    const notificationCount = Number(data.topNotificationCount);

    if (
      !Number.isInteger(cooldown) ||
      cooldown < 1 ||
      cooldown > 365
    ) {
      setError("Donation cooldown must be between 1 and 365 days.");
      return;
    }

    if (
      !Number.isInteger(notificationCount) ||
      notificationCount < 1 ||
      notificationCount > 100
    ) {
      setError("Top notification count must be between 1 and 100.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        donationCooldownDays: cooldown,
        topNotificationCount: notificationCount
      };

      const response = await api.put("/admin/settings", payload);

      setData((current) => ({
        ...current,
        ...(response.data.settings || payload)
      }));

      setSuccess(response.data.message || "Settings saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loader}>
        <Loader />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="System Settings"
        subtitle="Configure matching and notification preferences for DonorNexa."
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <div className={styles.introCard}>
        <div className={styles.introIcon}>
          <Settings size={23} />
        </div>

        <div>
          <h2>Platform Configuration</h2>
          <p>
            Manage the system values used by donor matching and
            notification workflows.
          </p>
        </div>
      </div>

      <form className={styles.settingsForm} onSubmit={save}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Matching Preferences</h2>
            <p>Control the configurable matching parameters.</p>
          </div>
        </div>

        <div className={styles.settingsGrid}>
          <section className={styles.settingCard}>
            <div className={styles.settingTop}>
              <div className={`${styles.settingIcon} ${styles.redIcon}`}>
                <Clock3 size={21} />
              </div>

              <span className={styles.settingTag}>Matching Rule</span>
            </div>

            <h3>Donation Cooldown</h3>

            <p className={styles.description}>
              Minimum number of days between donations used by
              the preliminary donor matching eligibility rule.
            </p>

            <label className={styles.inputLabel} htmlFor="cooldown">
              Cooldown Period
            </label>

            <div className={styles.numberInput}>
              <input
                id="cooldown"
                name="donationCooldownDays"
                type="number"
                min="1"
                max="365"
                step="1"
                value={data.donationCooldownDays}
                onChange={handleChange}
                required
              />
              <span>Days</span>
            </div>

            <div className={styles.rangeInfo}>
              <span>Minimum: 1 day</span>
              <span>Maximum: 365 days</span>
            </div>

            <div className={styles.defaultInfo}>
              Default configuration: 90 days
            </div>
          </section>

          <section className={styles.settingCard}>
            <div className={styles.settingTop}>
              <div className={`${styles.settingIcon} ${styles.blueIcon}`}>
                <Bell size={21} />
              </div>

              <span className={styles.settingTag}>Notification Rule</span>
            </div>

            <h3>Top Notification Count</h3>

            <p className={styles.description}>
              Maximum number of top-ranked donors included in
              the matching notification workflow.
            </p>

            <label
              className={styles.inputLabel}
              htmlFor="notificationCount"
            >
              Number of Donors
            </label>

            <div className={styles.numberInput}>
              <input
                id="notificationCount"
                name="topNotificationCount"
                type="number"
                min="1"
                max="100"
                step="1"
                value={data.topNotificationCount}
                onChange={handleChange}
                required
              />
              <span>Donors</span>
            </div>

            <div className={styles.rangeInfo}>
              <span>Minimum: 1</span>
              <span>Maximum: 100</span>
            </div>

            <div className={styles.defaultInfo}>
              Default configuration: 10 donors
            </div>
          </section>
        </div>

        <div className={styles.footer}>
          <div className={styles.footerText}>
            <strong>Save Configuration</strong>
            <span>Apply your updated system settings.</span>
          </div>

          <div className={styles.footerActions}>
            <button
              type="button"
              className={styles.resetButton}
              onClick={resetDefaults}
              disabled={busy}
            >
              <RotateCcw size={15} />
              Reset Defaults
            </button>

            <button
              type="submit"
              className={styles.saveButton}
              disabled={busy}
            >
              {busy ? (
                <RefreshCw size={16} className={styles.spin} />
              ) : (
                <Save size={16} />
              )}

              {busy ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
