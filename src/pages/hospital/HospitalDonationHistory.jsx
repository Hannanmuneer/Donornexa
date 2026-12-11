
import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Droplet, CalendarDays, PackageCheck } from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./HospitalDonationHistory.module.css";

export default function HospitalDonationHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const load = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await api.get("/donations/hospital-history");
      setDonations(response.data.donations || []);
      setError("");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalUnits = donations.reduce(
    (total, item) => total + Number(item.units || 0),
    0
  );

  const filteredDonations = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return donations;

    return donations.filter((item) => {
      const bloodGroup =
        item.donorId?.bloodGroup ||
        item.matchId?.requestId?.bloodGroup ||
        "";

      const urgency = item.matchId?.requestId?.urgency || "";
      const ward = item.matchId?.requestId?.ward || "";

      return [bloodGroup, urgency, ward, item.units]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [donations, search]);

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Donation History"
        subtitle="View the record of completed donations received by your hospital."
      />

      {error && <Alert>{error}</Alert>}

      <div className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <PackageCheck size={21} />
          </div>
          <div>
            <span>Completed Donations</span>
            <strong>{donations.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Total Units Received</span>
            <strong>{totalUnits}</strong>
          </div>
        </article>
      </div>

      <div className={styles.sectionHeader}>
        <div>
          <h2>Completed Donation Records</h2>
          <p>All donations verified by your hospital.</p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => load(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      <div className={styles.searchBox}>
        <Search size={17} />
        <input
          type="search"
          placeholder="Search by blood group, ward or urgency..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredDonations.length === 0 ? (
        <EmptyState
          title="No donation records found"
          description={
            donations.length
              ? "Try another search term."
              : "Completed and verified donations will appear here."
          }
        />
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Ward</th>
                  <th>Urgency</th>
                  <th>Donation Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredDonations.map((item) => {
                  const request = item.matchId?.requestId || {};
                  const bloodGroup =
                    item.donorId?.bloodGroup ||
                    request.bloodGroup ||
                    "—";

                  return (
                    <tr key={item._id}>
                      <td>
                        <span className={styles.bloodGroup}>
                          <Droplet size={15} />
                          {bloodGroup}
                        </span>
                      </td>

                      <td className={styles.units}>
                        {item.units || 0}
                      </td>

                      <td>{request.ward || "—"}</td>

                      <td>{request.urgency || "—"}</td>

                      <td>
                        <span className={styles.date}>
                          <CalendarDays size={14} />
                          {formatDate(item.donatedOn)}
                        </span>
                      </td>

                      <td>
                        <span className={styles.completedBadge}>
                          Completed
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
