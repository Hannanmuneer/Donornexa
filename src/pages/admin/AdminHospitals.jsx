
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Search,
  Building2,
  CheckCircle2,
  Clock3,
  XCircle,
  ShieldCheck,
  ShieldOff,
  MapPin,
  FileText,
  X,
} from "lucide-react";

import api from "../../services/api";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./AdminHospitals.module.css";

export default function AdminHospitals() {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/hospitals", {
        params: {
          search: query.trim() || undefined,
          status: status || undefined,
          limit: 50,
        },
      });

      setRows(response.data.hospitals || []);
    } catch (err) {
      setError(getErrorMessage(err));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const handleSearch = (event) => {
    event.preventDefault();
    load();
  };

  const resetFilters = async () => {
    setQuery("");
    setStatus("");
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/hospitals", {
        params: { limit: 50 },
      });

      setRows(response.data.hospitals || []);
    } catch (err) {
      setError(getErrorMessage(err));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleAccount = async (hospital) => {
    if (!hospital.userId?._id) {
      setError("Hospital account information is unavailable.");
      return;
    }

    const nextStatus =
      hospital.userId.status === "active" ? "blocked" : "active";

    setBusy(hospital._id);
    setError("");

    try {
      await api.patch(
        `/admin/users/${hospital.userId._id}/status`,
        { status: nextStatus }
      );

      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const pendingCount = rows.filter(
    (hospital) => hospital.verificationStatus === "pending"
  ).length;

  const approvedCount = rows.filter(
    (hospital) => hospital.verificationStatus === "approved"
  ).length;

  const rejectedCount = rows.filter(
    (hospital) => hospital.verificationStatus === "rejected"
  ).length;

  const getVerificationClass = (value) => {
    if (value === "approved") return styles.approved;
    if (value === "rejected") return styles.rejected;
    return styles.pending;
  };

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>
            ADMIN PANEL <span>/</span> HOSPITAL MANAGEMENT
          </div>

          <h1>Manage Hospitals</h1>

          <p>
            Review hospital profiles, verification status and account access.
          </p>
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
            <Building2 size={21} />
          </div>

          <div>
            <span>Loaded hospitals</span>
            <strong>{loading ? "—" : rows.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.pendingIcon}`}>
            <Clock3 size={21} />
          </div>

          <div>
            <span>Pending verification</span>
            <strong>{loading ? "—" : pendingCount}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.approvedIcon}`}>
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Approved hospitals</span>
            <strong>{loading ? "—" : approvedCount}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.rejectedIcon}`}>
            <XCircle size={21} />
          </div>

          <div>
            <span>Rejected hospitals</span>
            <strong>{loading ? "—" : rejectedCount}</strong>
          </div>
        </article>
      </section>

      <section className={styles.managementPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Hospital Directory</h2>
            <p>Search hospitals and review their registration details.</p>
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
              placeholder="Search hospital or licence number..."
              aria-label="Search hospital or licence"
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
            aria-label="Filter verification status"
          >
            <option value="">All verification states</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button type="submit" className={styles.searchButton}>
            <Search size={16} />
            Search
          </button>

          <button
            type="button"
            className={styles.resetButton}
            onClick={resetFilters}
          >
            Reset
          </button>
        </form>

        {loading ? (
          <div className={styles.loading}>
            <Loader label="Loading hospitals..." />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState title="No hospitals found" />
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>HOSPITAL</th>
                  <th>ACCOUNT EMAIL</th>
                  <th>LICENCE NUMBER</th>
                  <th>CITY</th>
                  <th>VERIFICATION</th>
                  <th>TRUST SCORE</th>
                  <th>REGISTERED</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((hospital) => (
                  <tr key={hospital._id}>
                    <td>
                      <div className={styles.hospitalCell}>
                        <div className={styles.hospitalAvatar}>
                          <Building2 size={18} />
                        </div>

                        <div className={styles.hospitalInfo}>
                          <strong>
                            {hospital.hospitalName || "Unnamed hospital"}
                          </strong>
                          <span>Hospital account</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={styles.email}>
                        {hospital.userId?.email || "—"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.licence}>
                        <FileText size={14} />
                        {hospital.licenceNo || "—"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.city}>
                        <MapPin size={14} />
                        {hospital.city?.name || "—"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${getVerificationClass(
                          hospital.verificationStatus
                        )}`}
                      >
                        <span />
                        {hospital.verificationStatus || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.trustScore}>
                        {hospital.trustScore ?? "—"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.date}>
                        {formatDate(hospital.createdAt)}
                      </span>
                    </td>

                    <td>
                      {hospital.userId?._id ? (
                        <button
                          type="button"
                          className={`${styles.actionButton} ${
                            hospital.userId.status === "active"
                              ? styles.blockButton
                              : styles.unblockButton
                          }`}
                          disabled={busy === hospital._id}
                          onClick={() => toggleAccount(hospital)}
                        >
                          {busy === hospital._id ? (
                            "Updating..."
                          ) : hospital.userId.status === "active" ? (
                            <>
                              <ShieldOff size={14} />
                              Block
                            </>
                          ) : (
                            <>
                              <ShieldCheck size={14} />
                              Unblock
                            </>
                          )}
                        </button>
                      ) : (
                        <span className={styles.unavailable}>Unavailable</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && rows.length > 0 && (
          <div className={styles.tableFooter}>
            <span>Showing {rows.length} loaded hospitals</span>
            <span>Maximum 50 records per request</span>
          </div>
        )}
      </section>
    </div>
  );
}
