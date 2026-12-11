
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  RefreshCw,
  ClipboardList,
  Droplet,
  Building2,
  Clock3,
  History,
  CheckCircle2
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./AdminActivity.module.css";

function getActivityIcon(type) {
  if (type === "Blood Request") return ClipboardList;
  if (type === "Donation") return Droplet;
  if (type === "Hospital Verification") return Building2;
  return Activity;
}

function getActivityClass(type) {
  if (type === "Blood Request") return styles.requestIcon;
  if (type === "Donation") return styles.donationIcon;
  if (type === "Hospital Verification") return styles.hospitalIcon;
  return styles.defaultIcon;
}

export default function AdminActivity() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/recent-activities");
      const activities = response.data.activities || {};

      const combined = [
        ...(activities.bloodRequests || []).map((item) => ({
          ...item,
          action: "Blood request created or updated",
          entityType: "Blood Request",
          displayName: item.hospitalId?.hospitalName || "Hospital"
        })),

        ...(activities.donations || []).map((item) => ({
          ...item,
          action: "Donation recorded",
          entityType: "Donation",
          displayName: item.hospitalId?.hospitalName || "Hospital"
        })),

        ...(activities.hospitalVerifications || []).map((item) => ({
          ...item,
          action: `Hospital ${item.verificationStatus || "status updated"}`,
          entityType: "Hospital Verification",
          displayName: item.hospitalName || "Hospital"
        }))
      ];

      combined.sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt || 0);
        const dateB = new Date(b.updatedAt || b.createdAt || 0);
        return dateB - dateA;
      });

      setRows(combined);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const stats = useMemo(() => ({
    total: rows.length,
    requests: rows.filter((item) => item.entityType === "Blood Request").length,
    donations: rows.filter((item) => item.entityType === "Donation").length,
    verifications: rows.filter(
      (item) => item.entityType === "Hospital Verification"
    ).length
  }), [rows]);

  return (
    <div className={styles.page}>
      <PageHeader
        title="System Activity"
        subtitle="Review recent operations and updates across DonorNexa."
        action={
          <button
            type="button"
            className="btn btn-light"
            onClick={loadActivities}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        }
      />

      {error && <Alert>{error}</Alert>}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blueIcon}`}>
            <History size={21} />
          </div>
          <div>
            <span>Total Activities</span>
            <strong>{stats.total}</strong>
            <small>Loaded recent records</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Blood Requests</span>
            <strong>{stats.requests}</strong>
            <small>Request activities</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Donations</span>
            <strong>{stats.donations}</strong>
            <small>Donation records</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
            <Building2 size={21} />
          </div>
          <div>
            <span>Hospital Verifications</span>
            <strong>{stats.verifications}</strong>
            <small>Verification activities</small>
          </div>
        </div>
      </div>

      <section className={styles.activityPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Recent Activity Timeline</h2>
            <p>Latest recorded operations from the system.</p>
          </div>

          <span className={styles.liveLabel}>
            <span />
            Recent Records
          </span>
        </div>

        {loading ? (
          <div className={styles.loader}>
            <Loader />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState title="No recent activity" />
          </div>
        ) : (
          <div className={styles.timeline}>
            {rows.map((item, index) => {
              const Icon = getActivityIcon(item.entityType);
              const activityDate = item.updatedAt || item.createdAt;

              return (
                <article
                  className={styles.activityItem}
                  key={`${item.entityType}-${item._id || index}`}
                >
                  <div className={styles.timelineTrack}>
                    <div
                      className={`${styles.activityIcon} ${getActivityClass(
                        item.entityType
                      )}`}
                    >
                      <Icon size={18} />
                    </div>

                    {index !== rows.length - 1 && (
                      <span className={styles.timelineLine} />
                    )}
                  </div>

                  <div className={styles.activityContent}>
                    <div className={styles.activityTop}>
                      <div>
                        <h3>{item.action}</h3>
                        <span className={styles.category}>
                          {item.entityType}
                        </span>
                      </div>

                      <span className={styles.activityDate}>
                        <Clock3 size={13} />
                        {formatDate(activityDate)}
                      </span>
                    </div>

                    <div className={styles.activityDetails}>
                      <div className={styles.detailItem}>
                        <Building2 size={14} />
                        <span>{item.displayName || "System"}</span>
                      </div>

                      <div className={styles.detailItem}>
                        <CheckCircle2 size={14} />
                        <span>
                          {item.userId?.email ||
                            item.user?.email ||
                            "System"}
                        </span>
                      </div>
                    </div>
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
