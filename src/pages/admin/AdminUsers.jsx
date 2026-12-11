
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  X,
} from "lucide-react";

import api from "../../services/api";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./AdminUsers.module.css";

export default function AdminUsers({ role = "donor" }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");

  const isDonorPage = role === "donor";
  const pageTitle = isDonorPage ? "Manage Donors" : "Manage Hospitals";
  const pageDescription = isDonorPage
    ? "View and manage registered blood donor accounts."
    : "View and manage registered hospital accounts.";

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/users", {
        params: {
          role,
          status: status || undefined,
          search: query.trim() || undefined,
          limit: 50,
        },
      });

      setRows(response.data.users || []);
    } catch (err) {
      setError(getErrorMessage(err));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [role, status]);

  const handleSearch = (event) => {
    event.preventDefault();
    load();
  };

  const clearSearch = () => {
    setQuery("");
    setStatus("");
    setError("");
    setLoading(true);

    api
      .get("/admin/users", {
        params: { role, limit: 50 },
      })
      .then((response) => {
        setRows(response.data.users || []);
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setRows([]);
      })
      .finally(() => setLoading(false));
  };

  const toggleStatus = async (user) => {
    const nextStatus =
      user.status === "active" ? "blocked" : "active";

    setBusy(user._id);
    setError("");

    try {
      await api.patch(`/admin/users/${user._id}/status`, {
        status: nextStatus,
      });

      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const activeCount = rows.filter(
    (user) => user.status === "active"
  ).length;

  const blockedCount = rows.filter(
    (user) => user.status === "blocked"
  ).length;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>
            ADMIN PANEL <span>/</span> USER MANAGEMENT
          </div>

          <h1>{pageTitle}</h1>
          <p>{pageDescription}</p>
        </div>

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
      </header>

      {error && (
        <div className={styles.alert}>
          <Alert>{error}</Alert>
        </div>
      )}

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Users size={21} />
          </div>

          <div>
            <span>Loaded records</span>
            <strong>{loading ? "—" : rows.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active accounts</span>
            <strong>{loading ? "—" : activeCount}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blockedIcon}`}>
            <UserX size={21} />
          </div>

          <div>
            <span>Blocked accounts</span>
            <strong>{loading ? "—" : blockedCount}</strong>
          </div>
        </article>
      </section>

      <section className={styles.managementPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{isDonorPage ? "Donor Directory" : "Hospital Directory"}</h2>
            <p>Search accounts and manage their current status.</p>
          </div>

          <span className={styles.resultCount}>
            {loading ? "Loading..." : `${rows.length} results`}
          </span>
        </div>

        <form className={styles.filterBar} onSubmit={handleSearch}>
          <label className={styles.searchField}>
            <Search size={18} />

            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search by name or email"
            />

            {query && (
              <button
                type="button"
                className={styles.clearSearch}
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={styles.statusSelect}
            aria-label="Filter by account status"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>

          <button type="submit" className={styles.searchButton}>
            <Search size={16} />
            Search
          </button>

          <button
            type="button"
            className={styles.resetButton}
            onClick={clearSearch}
          >
            Reset
          </button>
        </form>

        {loading ? (
          <div className={styles.loading}>
            <Loader label="Loading accounts..." />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState title="No accounts found" />
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ACCOUNT</th>
                  <th>EMAIL ADDRESS</th>
                  <th>ROLE</th>
                  <th>STATUS</th>
                  <th>REGISTERED DATE</th>
                  <th className={styles.actionHeading}>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className={styles.accountCell}>
                        <div className={styles.avatar}>
                          {(user.name || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className={styles.accountInfo}>
                          <strong>{user.name || "Unnamed user"}</strong>
                          <span>Account holder</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={styles.email}>
                        {user.email || "—"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.roleBadge}>
                        {user.role || role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          user.status === "active"
                            ? styles.statusActive
                            : styles.statusBlocked
                        }`}
                      >
                        <span />
                        {user.status || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.dateCell}>
                        <CalendarDays size={14} />
                        {formatDate(user.createdAt)}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={`${styles.actionButton} ${
                          user.status === "active"
                            ? styles.blockButton
                            : styles.unblockButton
                        }`}
                        disabled={busy === user._id}
                        onClick={() => toggleStatus(user)}
                      >
                        {busy === user._id ? (
                          "Updating..."
                        ) : user.status === "active" ? (
                          <>
                            <ShieldOff size={15} />
                            Block
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={15} />
                            Unblock
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && rows.length > 0 && (
          <div className={styles.tableFooter}>
            <span>
              Showing {rows.length} loaded accounts
            </span>
            <span>Maximum 50 records per request</span>
          </div>
        )}
      </section>
    </div>
  );
}
