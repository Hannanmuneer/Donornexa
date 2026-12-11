
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  Plus,
  Search,
  Droplet,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Users,
  XCircle
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";

import {
  getErrorMessage,
  formatDate
} from "../../utils/format";

import styles from "./HospitalRequests.module.css";

export default function HospitalRequests() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [filter, setFilter] = useState("");

  const nav = useNavigate();

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const r = await api.get("/blood-requests/my-requests");
      setRows(r.data.bloodRequests || []);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const generate = async (id) => {
    setBusy(id);
    setError("");

    try {
      await api.post(`/request-matches/request/${id}`);

      nav("/hospital/matched-donors", {
        state: { requestId: id }
      });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const cancel = async (id) => {
    if (
      !window.confirm(
        "Cancel this blood request? Accepted reservations will be handled by the backend cancellation workflow."
      )
    ) {
      return;
    }

    setBusy(id);
    setError("");

    try {
      await api.put(`/blood-requests/${id}/cancel`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const visible = rows.filter(
    (x) => !filter || x.status === filter
  );

  const activeCount = rows.filter((x) =>
    ["open", "partially_fulfilled"].includes(x.status)
  ).length;

  const fulfilledCount = rows.filter(
    (x) => x.status === "fulfilled"
  ).length;

  const totalUnits = rows.reduce(
    (sum, item) => sum + Number(item.unitsNeeded || 0),
    0
  );

  const statusOptions = [
    "open",
    "partially_fulfilled",
    "fulfilled",
    "cancelled",
    "expired"
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Manage Blood Requests"
        subtitle="View your hospital requests, find donors and manage request status."
        action={
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.refreshButton}
              onClick={load}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? styles.spinning : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              className={styles.createButton}
              onClick={() => nav("/hospital/create-request")}
            >
              <Plus size={17} />
              Create Request
            </button>
          </div>
        }
      />

      {error && (
        <div className={styles.alert}>
          <Alert>{error}</Alert>
        </div>
      )}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Requests</span>
            <strong>{rows.length}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>
            <Clock3 size={21} />
          </div>
          <div>
            <span>Active Requests</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.fulfilledIcon}`}>
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Fulfilled Requests</span>
            <strong>{fulfilledCount}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.unitsIcon}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Total Units Requested</span>
            <strong>{totalUnits}</strong>
          </div>
        </div>
      </div>

      <section className={styles.requestsCard}>
        <div className={styles.cardHeader}>
          <div>
            <h2>Blood Request Records</h2>
            <p>
              {visible.length} {visible.length === 1 ? "request" : "requests"} found
            </p>
          </div>

          <div className={styles.filterBox}>
            <Search size={17} />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter requests by status"
            >
              <option value="">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className={styles.loader}>
            <Loader />
          </div>
        ) : visible.length === 0 ? (
          <div className={styles.emptyState}>
            <EmptyState
              title="No requests found"
              description="Create a blood request after your hospital has been approved."
            />
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Urgency</th>
                  <th>Required By</th>
                  <th>Ward</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {visible.map((r) => {
                  const isActive = [
                    "open",
                    "partially_fulfilled"
                  ].includes(r.status);

                  return (
                    <tr key={r._id}>
                      <td>
                        <div className={styles.bloodGroup}>
                          <span className={styles.bloodIcon}>
                            <Droplet size={15} />
                          </span>
                          <strong>{r.bloodGroup}</strong>
                        </div>
                      </td>

                      <td>
                        <div className={styles.units}>
                          <strong>{r.unitsFulfilled || 0}</strong>
                          <span>/ {r.unitsNeeded}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`${styles.urgency} ${
                            styles[
                              `urgency${r.urgency}`
                            ] || ""
                          }`}
                        >
                          {r.urgency}
                        </span>
                      </td>

                      <td className={styles.dateCell}>
                        {formatDate(r.requiredBy)}
                      </td>

                      <td className={styles.wardCell}>
                        {r.ward || "—"}
                      </td>

                      <td>
                        <StatusBadge value={r.status} />
                      </td>

                      <td>
                        <div className={styles.rowActions}>
                          {isActive ? (
                            <>
                              <button
                                type="button"
                                className={styles.findButton}
                                disabled={busy === r._id}
                                onClick={() => generate(r._id)}
                              >
                                <Users size={14} />
                                {busy === r._id
                                  ? "Please wait..."
                                  : "Find Donors"}
                              </button>

                              <button
                                type="button"
                                className={styles.cancelButton}
                                disabled={busy === r._id}
                                onClick={() => cancel(r._id)}
                                title="Cancel request"
                                aria-label="Cancel request"
                              >
                                <XCircle size={15} />
                              </button>
                            </>
                          ) : (
                            <span className={styles.noAction}>
                              No actions
                            </span>
                          )}
                        </div>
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
