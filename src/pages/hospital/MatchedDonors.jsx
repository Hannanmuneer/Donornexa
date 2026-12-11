
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  Users,
  Droplet,
  Award,
  MapPin,
  Phone,
  ClipboardList
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";

import { getErrorMessage } from "../../utils/format";

import styles from "./MatchedDonors.module.css";

export default function MatchedDonors() {
  const loc = useLocation();

  const [requestId, setRequestId] = useState(
    loc.state?.requestId || ""
  );

  const [rows, setRows] = useState([]);
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState("");
  const [contacts, setContacts] = useState({});

  const load = async (id = requestId) => {
    if (!id) return;

    setLoading(true);
    setError("");
    setSuccess("");
    setRows([]);
    setRequest(null);
    setContacts({});

    try {
      const r = await api.get(`/request-matches/request/${id}`);

      setRows(r.data.matches || []);
      setRequest(r.data.request || null);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (requestId) load(requestId);
  }, []);

  const reveal = async (matchId) => {
    setBusy(matchId);
    setError("");

    try {
      const r = await api.get(
        `/request-matches/${matchId}/contact`
      );

      setContacts((v) => ({
        ...v,
        [matchId]: r.data.contact || r.data
      }));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const verify = async (matchId) => {
    if (
      !window.confirm(
        "Confirm that one unit has been verified by authorized hospital staff?"
      )
    ) {
      return;
    }

    setBusy(matchId);
    setError("");
    setSuccess("");

    try {
      const r = await api.post(
        `/donations/verify/${matchId}`,
        { units: 1 }
      );

      setSuccess(
        r.data.message ||
        "Donation recorded and inventory updated."
      );

      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy("");
    }
  };

  const acceptedCount = rows.filter(
    (m) => ["accepted", "donated"].includes(m.status)
  ).length;

  const donatedCount = rows.filter(
    (m) => m.status === "donated"
  ).length;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Matched Donors"
        subtitle="Review ranked donor matches for your hospital blood requests."
        action={
          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => load()}
            disabled={!requestId || loading}
          >
            <RefreshCw
              size={16}
              className={loading ? styles.spinning : ""}
            />
            Refresh
          </button>
        }
      />

      {error && (
        <div className={styles.alert}>
          <Alert>{error}</Alert>
        </div>
      )}

      {success && (
        <div className={styles.alert}>
          <Alert type="success">{success}</Alert>
        </div>
      )}

      <section className={styles.searchCard}>
        <div className={styles.searchHeading}>
          <div className={styles.searchIcon}>
            <Search size={20} />
          </div>

          <div>
            <h2>Find Request Matches</h2>
            <p>Enter a blood request ID to view its matched donors.</p>
          </div>
        </div>

        <div className={styles.searchForm}>
          <input
            type="text"
            value={requestId}
            onChange={(e) => setRequestId(e.target.value)}
            placeholder="Enter blood request ID"
            aria-label="Blood request ID"
          />

          <button
            type="button"
            className={styles.loadButton}
            onClick={() => load(requestId)}
            disabled={!requestId.trim() || loading}
          >
            <Search size={16} />
            {loading ? "Loading..." : "Load Matches"}
          </button>
        </div>
      </section>

      {request && (
        <>
          <div className={styles.requestCard}>
            <div className={styles.requestMain}>
              <div className={styles.requestIcon}>
                <Droplet size={23} />
              </div>

              <div>
                <span className={styles.requestLabel}>
                  Selected Blood Request
                </span>
                <h2>{request.bloodGroup} Blood Request</h2>
                <p>
                  Request ID: {request._id || requestId}
                </p>
              </div>
            </div>

            <StatusBadge value={request.status} />
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <Users size={21} />
              </div>
              <div>
                <span>Matched Donors</span>
                <strong>{rows.length}</strong>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.acceptedIcon}`}>
                <CheckCircle2 size={21} />
              </div>
              <div>
                <span>Accepted Matches</span>
                <strong>{acceptedCount}</strong>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.donatedIcon}`}>
                <Award size={21} />
              </div>
              <div>
                <span>Donated Matches</span>
                <strong>{donatedCount}</strong>
              </div>
            </div>
          </div>

          <section className={styles.requestDetails}>
            <div>
              <span>Units Needed</span>
              <strong>{request.unitsNeeded ?? 0}</strong>
            </div>

            <div>
              <span>Units Accepted</span>
              <strong>{request.unitsAccepted ?? 0}</strong>
            </div>

            <div>
              <span>Units Fulfilled</span>
              <strong>{request.unitsFulfilled ?? 0}</strong>
            </div>
          </section>
        </>
      )}

      <section className={styles.matchesSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Donor Matches</h2>
            <p>
              {rows.length} {rows.length === 1 ? "donor" : "donors"} found
            </p>
          </div>

          {rows.length > 0 && (
            <span className={styles.rankedLabel}>
              <Award size={15} />
              Ranked Matches
            </span>
          )}
        </div>

        {loading ? (
          <div className={styles.loader}>
            <Loader />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.emptyState}>
            <EmptyState
              title="No matches loaded"
              description="Create a blood request, then use Find Donors to generate ranked matches."
            />
          </div>
        ) : (
          <div className={styles.donorGrid}>
            {rows.map((m) => {
              const isAccepted = ["accepted", "donated"].includes(
                m.status
              );

              return (
                <article
                  className={styles.donorCard}
                  key={m.matchId}
                >
                  <div className={styles.donorHeader}>
                    <div className={styles.rankBadge}>
                      <Award size={16} />
                      Rank #{m.rank || "—"}
                    </div>

                    <StatusBadge value={m.status} />
                  </div>

                  <div className={styles.donorIdentity}>
                    <div className={styles.donorAvatar}>
                      <Users size={23} />
                    </div>

                    <div>
                      <h3>Matched Donor</h3>
                      <span>
                        Match score: {m.matchScore ?? "—"}
                      </span>
                    </div>
                  </div>

                  <div className={styles.donorInfo}>
                    <div className={styles.infoRow}>
                      <Droplet size={16} />
                      <span>Blood Group</span>
                      <strong>{m.donor?.bloodGroup || "—"}</strong>
                    </div>

                    <div className={styles.infoRow}>
                      <MapPin size={16} />
                      <span>City</span>
                      <strong>{m.donor?.city || "—"}</strong>
                    </div>

                    <div className={styles.infoRow}>
                      <Phone size={16} />
                      <span>Contact</span>
                      <strong>
                        {contacts[m.matchId]?.phone ||
                          m.donor?.maskedPhone ||
                          "Hidden"}
                      </strong>
                    </div>
                  </div>

                  {isAccepted && (
                    <button
                      type="button"
                      className={styles.revealButton}
                      disabled={busy === m.matchId}
                      onClick={() => reveal(m.matchId)}
                    >
                      <Eye size={16} />
                      {busy === m.matchId
                        ? "Please wait..."
                        : contacts[m.matchId]
                          ? "Refresh Contact"
                          : "Reveal Contact"}
                    </button>
                  )}

                  {contacts[m.matchId] && (
                    <div className={styles.contactBox}>
                      <span>Donor Contact</span>
                      <strong>
                        {contacts[m.matchId].name || "Donor"}
                      </strong>
                      <p>{contacts[m.matchId].phone || "—"}</p>
                    </div>
                  )}

                  {m.status === "accepted" && (
                    <button
                      type="button"
                      className={styles.verifyButton}
                      disabled={busy === m.matchId}
                      onClick={() => verify(m.matchId)}
                    >
                      <CheckCircle2 size={16} />
                      {busy === m.matchId
                        ? "Processing..."
                        : "Verify 1 Unit"}
                    </button>
                  )}

                  {m.status === "donated" && (
                    <div className={styles.completedLabel}>
                      <CheckCircle2 size={16} />
                      Donation Verified
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
