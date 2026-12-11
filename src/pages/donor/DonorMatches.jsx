
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Phone,
  CalendarDays,
  Clock3,
  Droplet,
  RefreshCw,
  CheckCircle2,
  XCircle,
  MessageSquare
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";
import { getErrorMessage, formatDate } from "../../utils/format";

import styles from "./DonorMatches.module.css";

export default function DonorMatches() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [decline, setDecline] = useState({});

  const load = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/request-matches/my-matches");
      setRows(response.data.matches || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const respond = async (id, status) => {
    setBusy(id);
    setError("");

    try {
      await api.patch(`/request-matches/${id}/respond`, {
        status,
        declineReason:
          status === "declined" ? decline[id] || "" : undefined
      });

      setDecline((previous) => {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      });

      await load(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const notifiedCount = rows.filter((item) => item.status === "notified").length;
  const acceptedCount = rows.filter((item) => item.status === "accepted").length;
  const completedCount = rows.filter((item) => item.status === "donated").length;

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Blood Requests & Matches"
        subtitle="Review blood requests matched with your donor profile."
        action={
          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => load(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spin : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        }
      />

      {error && <Alert>{error}</Alert>}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blueIcon}`}>
            <Droplet size={20} />
          </div>
          <div>
            <span>Total Matches</span>
            <strong>{rows.length}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.amberIcon}`}>
            <MessageSquare size={20} />
          </div>
          <div>
            <span>Awaiting Response</span>
            <strong>{notifiedCount}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Accepted</span>
            <strong>{acceptedCount}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
            <Droplet size={20} />
          </div>
          <div>
            <span>Donations Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      <div className={styles.sectionHeading}>
        <div>
          <h2>Your Matched Requests</h2>
          <p>Requests received from hospitals through donor matching.</p>
        </div>
        <span className={styles.resultCount}>
          {rows.length} {rows.length === 1 ? "Request" : "Requests"}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className={styles.emptyWrapper}>
          <EmptyState
            title="No matches yet"
            description="Matching requests from verified hospitals will appear here when generated."
          />
        </div>
      ) : (
        <div className={styles.recordGrid}>
          {rows.map((match) => {
            const hospital = match.requestId?.hospitalId || {};
            const request = match.requestId || {};
            const isNotified = match.status === "notified";
            const isAccepted = match.status === "accepted";
            const isCompleted = match.status === "donated";

            return (
              <article className={styles.matchCard} key={match._id}>
                <div className={styles.cardTop}>
                  <div className={styles.bloodGroup}>
                    <div className={styles.bloodIcon}>
                      <Droplet size={20} />
                    </div>
                    <div>
                      <span>Blood Group Required</span>
                      <h3>{request.bloodGroup || "—"}</h3>
                    </div>
                  </div>

                  <StatusBadge value={match.status} />
                </div>

                <div className={styles.hospitalInfo}>
                  <div className={styles.hospitalIcon}>
                    <Building2 size={18} />
                  </div>
                  <div>
                    <span>Hospital</span>
                    <h4>{hospital.hospitalName || "Verified Hospital"}</h4>
                  </div>
                </div>

                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span>Urgency</span>
                    <strong
                      className={`${styles.urgency} ${
                        request.urgency === "Critical"
                          ? styles.critical
                          : request.urgency === "Urgent"
                          ? styles.urgent
                          : styles.normal
                      }`}
                    >
                      {request.urgency || "Normal"}
                    </strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Required By</span>
                    <strong>
                      <CalendarDays size={14} />
                      {formatDate(request.requiredBy)}
                    </strong>
                  </div>
                </div>

                {["accepted", "donated"].includes(match.status) && (
                  <div className={styles.contactBox}>
                    <h4>
                      <CheckCircle2 size={16} />
                      Hospital Contact Information
                    </h4>

                    <p>
                      <MapPin size={15} />
                      {hospital.address || hospital.city?.name || "Address not available"}
                    </p>

                    {hospital.phone && (
                      <p>
                        <Phone size={15} />
                        {hospital.phone}
                      </p>
                    )}
                  </div>
                )}

                {isNotified && (
                  <div className={styles.responseArea}>
                    <label htmlFor={`decline-${match._id}`}>
                      Optional reason for declining
                    </label>

                    <textarea
                      id={`decline-${match._id}`}
                      rows="3"
                      maxLength="500"
                      placeholder="Write a reason if you cannot accept this request..."
                      value={decline[match._id] || ""}
                      onChange={(event) =>
                        setDecline((previous) => ({
                          ...previous,
                          [match._id]: event.target.value
                        }))
                      }
                    />

                    <div className={styles.actionButtons}>
                      <button
                        type="button"
                        className={styles.acceptButton}
                        disabled={busy === match._id}
                        onClick={() => respond(match._id, "accepted")}
                      >
                        <CheckCircle2 size={16} />
                        {busy === match._id ? "Please wait..." : "Accept Request"}
                      </button>

                      <button
                        type="button"
                        className={styles.declineButton}
                        disabled={busy === match._id}
                        onClick={() => respond(match._id, "declined")}
                      >
                        <XCircle size={16} />
                        Decline
                      </button>
                    </div>
                  </div>
                )}

                {isAccepted && (
                  <div className={styles.statusMessage}>
                    <CheckCircle2 size={17} />
                    <span>
                      You accepted this request. The hospital has been notified.
                    </span>
                  </div>
                )}

                {isCompleted && (
                  <div className={styles.completedMessage}>
                    <CheckCircle2 size={17} />
                    <span>Donation marked as completed by the hospital.</span>
                  </div>
                )}

                {!["notified", "accepted", "donated"].includes(match.status) && (
                  <div className={styles.finalStatus}>
                    Current request status: <strong>{match.status?.replaceAll("_", " ") || "—"}</strong>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
