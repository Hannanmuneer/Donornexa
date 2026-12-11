
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Droplet,
  RefreshCw,
  Search,
  ClipboardCheck,
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./DonationManagement.module.css";

export default function DonationManagement() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState("");

  const load = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const response = await api.get("/blood-requests/my-requests");
      const requests = response.data.bloodRequests || [];

      const results = await Promise.allSettled(
        requests.map(async (request) => {
          const result = await api.get(
            `/request-matches/request/${request._id}`
          );

          return (result.data.matches || []).map((match) => ({
            ...match,
            request: result.data.request || request,
          }));
        })
      );

      const allMatches = results
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value);

      const acceptedMatches = allMatches.filter(
        (match) => match.status === "accepted"
      );

      setRows(acceptedMatches);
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

  const verifyDonation = async (matchId) => {
    const confirmed = window.confirm(
      "Are you sure you want to verify this donation?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setBusy(matchId);

    try {
      const response = await api.post(
        `/donations/verify/${matchId}`,
        { units: 1 }
      );

      setSuccess(
        response.data.message || "Donation verified successfully."
      );

      await load(true);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const filteredRows = rows.filter((match) => {
    const donorGroup = match.donorId?.bloodGroup || "";
    const requestGroup =
      match.request?.bloodGroup ||
      match.requestId?.bloodGroup ||
      "";

    const ward =
      match.request?.ward ||
      match.requestId?.ward ||
      "";

    const searchText = search.toLowerCase();

    return [donorGroup, requestGroup, ward]
      .join(" ")
      .toLowerCase()
      .includes(searchText);
  });

  const totalUnits = rows.length;

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Donation Management"
        subtitle="Review accepted donor matches and verify completed donations."
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <div className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Clock3 size={21} />
          </div>
          <div>
            <span>Awaiting Verification</span>
            <strong>{totalUnits}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Units Per Verification</span>
            <strong>1 Unit</strong>
          </div>
        </article>
      </div>

      <div className={styles.toolbar}>
        <div>
          <h2>Accepted Matches</h2>
          <p>Verify a donation after it has been completed.</p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => load(true)}
          disabled={refreshing || Boolean(busy)}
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
          placeholder="Search by blood group or ward..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          title="No accepted donations pending"
          description={
            rows.length
              ? "No matches found for your search."
              : "Accepted donor matches will appear here for donation verification."
          }
        />
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Ward</th>
                  <th>Urgency</th>
                  <th>Accepted On</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((match) => {
                  const request =
                    match.request || match.requestId || {};

                  const group = request.bloodGroup || "—";
                  const matchId = match._id;

                  return (
                    <tr key={matchId}>
                      <td>
                        <span className={styles.bloodGroup}>
                          <Droplet size={15} />
                          {group}
                        </span>
                      </td>

                      <td>{request.ward || "—"}</td>

                      <td>
                        <span className={styles.urgency}>
                          {request.urgency || "Normal"}
                        </span>
                      </td>

                      <td>
                        {formatDate(match.respondedAt || match.updatedAt)}
                      </td>

                      <td>
                        <span className={styles.acceptedBadge}>
                          <CheckCircle2 size={13} />
                          Accepted
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className={styles.verifyButton}
                          onClick={() => verifyDonation(matchId)}
                          disabled={Boolean(busy)}
                        >
                          {busy === matchId ? (
                            <>
                              <RefreshCw
                                size={15}
                                className={styles.spinning}
                              />
                              Verifying
                            </>
                          ) : (
                            <>
                              <ClipboardCheck size={15} />
                              Verify Donation
                            </>
                          )}
                        </button>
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
