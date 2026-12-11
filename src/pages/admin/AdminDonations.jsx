
import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  Download,
  Droplet,
  Building2,
  Users,
  CalendarDays
} from "lucide-react";

import api from "../../services/api";
import { downloadAdminReport } from "../../services/adminApi";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./AdminDonations.module.css";

function unwrap(payload) {
  if (Array.isArray(payload)) return payload;

  for (const key of ["donations", "data", "items"]) {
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
    return value.name || value.email || value.hospitalName || "—";
  }

  return String(value);
}

export default function AdminDonations() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [exporting, setExporting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/donations", {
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

  const totalUnits = rows.reduce(
    (sum, row) => sum + (Number(row.units) || 0),
    0
  );

  const uniqueHospitals = new Set(
    rows.map((row) => getValue(row, "hospitalId._id") || getValue(row, "hospitalId.hospitalName"))
      .filter(Boolean)
  ).size;

  const exportCSV = async () => {
    setExporting(true);
    setError("");

    try {
      await downloadAdminReport("donations");
    } catch (err) {
      setError(getErrorMessage(err, "Could not export donations."));
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    { key: "donorId.bloodGroup", label: "Blood Group" },
    { key: "hospitalId.hospitalName", label: "Hospital" },
    { key: "units", label: "Units" },
    { key: "donatedOn", label: "Donation Date", date: true },
    { key: "verifiedBy.email", label: "Verified By" }
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Manage Donations"
        subtitle="View and monitor recorded blood donation transactions."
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
          <div className={`${styles.statIcon} ${styles.red}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Loaded Donations</span>
            <strong>{rows.length}</strong>
            <small>Donation records</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>
            <Building2 size={21} />
          </div>
          <div>
            <span>Hospitals</span>
            <strong>{uniqueHospitals}</strong>
            <small>Represented in loaded records</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Total Units</span>
            <strong>{totalUnits}</strong>
            <small>From loaded records</small>
          </div>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Donation Records</h2>
            <p>Review donation history and verification details.</p>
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
              placeholder="Search donor, hospital, blood group..."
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
            title="No donation records found"
            description="Donation records will appear here when available."
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Donor Blood Group</th>
                  <th>Hospital</th>
                  <th>Units</th>
                  <th>Donation Date</th>
                  <th>Verified By</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((row, index) => (
                  <tr key={row._id || row.id || index}>
                    <td>
                      <div className={styles.bloodGroup}>
                        <span className={styles.bloodIcon}>
                          <Droplet size={16} />
                        </span>
                        <strong>
                          {display(getValue(row, "donorId.bloodGroup"))}
                        </strong>
                      </div>
                    </td>

                    <td>
                      <div className={styles.hospitalCell}>
                        <Building2 size={15} />
                        {display(getValue(row, "hospitalId.hospitalName"))}
                      </div>
                    </td>

                    <td>
                      <span className={styles.units}>
                        {display(row.units)}
                      </span>
                    </td>

                    <td>
                      <div className={styles.dateCell}>
                        <CalendarDays size={14} />
                        {row.donatedOn
                          ? formatDate(row.donatedOn)
                          : "—"}
                      </div>
                    </td>

                    <td>
                      {display(getValue(row, "verifiedBy.email"))}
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
