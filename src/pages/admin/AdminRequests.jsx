
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  Droplet,
  MapPin,
  CalendarDays,
  AlertTriangle
} from "lucide-react";

import api from "../../services/api";
import { BLOOD_GROUPS, URGENCIES } from "../../utils/constants";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./AdminRequests.module.css";

const STATUSES = [
  "open",
  "partially_fulfilled",
  "fulfilled",
  "cancelled",
  "expired"
];

export default function AdminRequests() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [urgency, setUrgency] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/blood-requests", {
        params: {
          status: status || undefined,
          bloodGroup: bloodGroup || undefined,
          urgency: urgency || undefined,
          limit: 50
        }
      });

      setRows(response.data.bloodRequests || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, bloodGroup, urgency]);

  const stats = useMemo(() => {
    return {
      total: rows.length,
      open: rows.filter((item) => item.status === "open").length,
      fulfilled: rows.filter((item) => item.status === "fulfilled").length,
      closed: rows.filter((item) =>
        ["cancelled", "expired"].includes(item.status)
      ).length
    };
  }, [rows]);

  const cancelRequest = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this blood request?"
    );

    if (!confirmed) return;

    setBusy(id);
    setError("");

    try {
      await api.patch(`/admin/blood-requests/${id}/cancel`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const clearFilters = () => {
    setStatus("");
    setBloodGroup("");
    setUrgency("");
  };

  const getUrgencyClass = (value) => {
    const normalized = value?.toLowerCase();

    if (normalized === "critical") return styles.critical;
    if (normalized === "urgent") return styles.urgent;

    return styles.normal;
  };

  const getStatusClass = (value) => {
    if (value === "open") return styles.open;
    if (value === "partially_fulfilled") return styles.partial;
    if (value === "fulfilled") return styles.fulfilled;
    if (value === "cancelled") return styles.cancelled;

    return styles.expired;
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Manage Blood Requests"
        subtitle="Monitor and manage blood requests submitted by hospitals."
        action={
          <button
            type="button"
            className="btn btn-light"
            onClick={load}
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
            <ClipboardList size={21} />
          </div>
          <div>
            <span className={styles.statLabel}>Loaded Requests</span>
            <strong>{stats.total}</strong>
            <small>Current filtered results</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.amberIcon}`}>
            <Clock3 size={21} />
          </div>
          <div>
            <span className={styles.statLabel}>Open Requests</span>
            <strong>{stats.open}</strong>
            <small>Awaiting fulfilment</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span className={styles.statLabel}>Fulfilled</span>
            <strong>{stats.fulfilled}</strong>
            <small>Successfully completed</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <XCircle size={21} />
          </div>
          <div>
            <span className={styles.statLabel}>Closed Requests</span>
            <strong>{stats.closed}</strong>
            <small>Cancelled or expired</small>
          </div>
        </div>
      </div>

      <section className={styles.contentPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Blood Request Records</h2>
            <p>Filter and review hospital blood requests.</p>
          </div>

          <span className={styles.resultCount}>
            {rows.length} records
          </span>
        </div>

        <div className={styles.filters}>
          <label className={styles.filterField}>
            <span>Request Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.filterField}>
            <span>Blood Group</span>
            <select
              value={bloodGroup}
              onChange={(event) => setBloodGroup(event.target.value)}
            >
              <option value="">All blood groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.filterField}>
            <span>Urgency Level</span>
            <select
              value={urgency}
              onChange={(event) => setUrgency(event.target.value)}
            >
              <option value="">All urgency levels</option>
              {URGENCIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className={styles.clearButton}
            onClick={clearFilters}
            disabled={!status && !bloodGroup && !urgency}
          >
            Clear Filters
          </button>
        </div>

        {loading ? (
          <div className={styles.loader}>
            <Loader />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState title="No blood requests found" />
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Blood Request</th>
                  <th>Hospital</th>
                  <th>Units</th>
                  <th>Urgency</th>
                  <th>Required By</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((item) => {
                  const canCancel = [
                    "open",
                    "partially_fulfilled"
                  ].includes(item.status);

                  return (
                    <tr key={item._id}>
                      <td>
                        <div className={styles.bloodCell}>
                          <div className={styles.bloodIcon}>
                            <Droplet size={18} />
                          </div>
                          <div>
                            <strong>{item.bloodGroup}</strong>
                            <small>
                              ID: {item._id?.slice(-7) || "—"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className={styles.hospitalCell}>
                          <strong>
                            {item.hospitalId?.hospitalName || "—"}
                          </strong>
                          <small>
                            <MapPin size={12} />
                            {item.hospitalId?.city?.name || "Hospital"}
                          </small>
                        </div>
                      </td>

                      <td>
                        <div className={styles.unitsCell}>
                          <strong>
                            {item.unitsFulfilled || 0}
                            <span> / {item.unitsNeeded}</span>
                          </strong>
                          <small>Fulfilled / Needed</small>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${getUrgencyClass(
                            item.urgency
                          )}`}
                        >
                          {item.urgency || "Normal"}
                        </span>
                      </td>

                      <td>
                        <div className={styles.dateCell}>
                          <CalendarDays size={15} />
                          {formatDate(item.requiredBy)}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${getStatusClass(
                            item.status
                          )}`}
                        >
                          {item.status?.replaceAll("_", " ") || "Unknown"}
                        </span>
                      </td>

                      <td>
                        {canCancel ? (
                          <button
                            type="button"
                            className={styles.cancelButton}
                            disabled={busy === item._id}
                            onClick={() => cancelRequest(item._id)}
                          >
                            {busy === item._id ? "Cancelling..." : "Cancel"}
                          </button>
                        ) : (
                          <span className={styles.noAction}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
