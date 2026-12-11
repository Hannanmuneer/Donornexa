
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  Download,
  History,
  UserRound,
  Activity,
  CalendarDays,
  FileText
} from "lucide-react";

import api from "../../services/api";
import { downloadAdminReport } from "../../services/adminApi";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./AdminAuditLogs.module.css";

function unwrap(payload) {
  if (Array.isArray(payload)) return payload;

  for (const key of ["auditLogs", "logs", "data", "items"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }

  return [];
}

function getValue(row, path) {
  return path.split(".").reduce((value, key) => value?.[key], row);
}

function display(value) {
  if (value === undefined || value === null || value === "") return "—";

  if (typeof value === "object") {
    return value.email || value.name || value._id || "—";
  }

  return String(value);
}

function humanize(value) {
  if (!value) return "System Activity";

  return String(value)
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AdminAuditLogs() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [exporting, setExporting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/audit-logs", {
        params: { limit: 50 }
      });

      setRows(unwrap(response.data));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredRows = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) return rows;

    return rows.filter((row) =>
      JSON.stringify(row).toLowerCase().includes(search)
    );
  }, [rows, query]);

  const uniqueUsers = new Set(
    rows.map((row) => getValue(row, "userId._id") || getValue(row, "userId.email"))
      .filter(Boolean)
  ).size;

  const uniqueActions = new Set(
    rows.map((row) => row.action).filter(Boolean)
  ).size;

  const exportCSV = async () => {
    setExporting(true);
    setError("");

    try {
      await downloadAdminReport("audit-logs");
    } catch (err) {
      setError(getErrorMessage(err, "Could not export audit logs."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Audit Logs"
        subtitle="Review recorded system activities and administrative events."
        action={
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={load}
              disabled={loading}
            >
              <RefreshCw size={15} />
              Refresh
            </button>

            <button
              type="button"
              className={styles.exportButton}
              onClick={exportCSV}
              disabled={exporting}
            >
              <Download size={15} />
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        }
      />

      {error && <Alert>{error}</Alert>}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>
            <History size={21} />
          </div>
          <div>
            <span>Loaded Activities</span>
            <strong>{rows.length}</strong>
            <small>Audit records</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.red}`}>
            <Activity size={21} />
          </div>
          <div>
            <span>Action Types</span>
            <strong>{uniqueActions}</strong>
            <small>Different recorded actions</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <UserRound size={21} />
          </div>
          <div>
            <span>Users Involved</span>
            <strong>{uniqueUsers}</strong>
            <small>Represented in loaded records</small>
          </div>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Activity History</h2>
            <p>Recorded actions across the DonorNexa platform.</p>
          </div>

          <span className={styles.count}>
            {filteredRows.length} Records
          </span>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <input
              type="search"
              placeholder="Search user, action, entity, IP..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className={styles.loader}>
            <Loader />
          </div>
        ) : filteredRows.length === 0 ? (
          <EmptyState
            title="No audit logs found"
            description="Recorded system activities will appear here."
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>IP Address</th>
                  <th>Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((row, index) => (
                  <tr key={row._id || row.id || index}>
                    <td>
                      <div className={styles.userCell}>
                        <span className={styles.userIcon}>
                          <UserRound size={15} />
                        </span>
                        <span>
                          {display(getValue(row, "userId.email"))}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className={styles.action}>
                        {humanize(row.action)}
                      </span>
                    </td>

                    <td>
                      <span className={styles.entityType}>
                        {humanize(row.entityType)}
                      </span>
                    </td>

                    <td>
                      <span className={styles.entityId}>
                        {display(row.entityId)}
                      </span>
                    </td>

                    <td>
                      <span className={styles.ipAddress}>
                        {display(row.ipAddress)}
                      </span>
                    </td>

                    <td>
                      <div className={styles.dateCell}>
                        <CalendarDays size={14} />
                        {row.createdAt
                          ? formatDate(row.createdAt)
                          : "—"}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
