
import { useEffect, useState } from "react";
import {
  Building2,
  FileText,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  MapPin,
  Eye,
  ShieldCheck
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";
import { getErrorMessage } from "../../utils/format";

import styles from "./AdminVerification.module.css";

export default function AdminVerification() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [viewing, setViewing] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/hospitals/pending");
      setRows(
        response.data.hospitals ||
        response.data.data ||
        []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const action = async (id, approve) => {
    setBusy(id);
    setError("");

    try {
      await api({
        method: "put",
        url: `/admin/hospitals/${id}/${approve ? "approve" : "reject"}`,
        data: approve
          ? {}
          : {
              reason: "Licence verification rejected by administrator"
            }
      });

      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const view = async (id) => {
    setViewing(id);
    setError("");

    try {
      const response = await api.get(
        `/admin/hospitals/${id}/licence`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);
      const newWindow = window.open(
        url,
        "_blank",
        "noopener,noreferrer"
      );

      if (!newWindow) {
        setError("Unable to open the PDF. Please allow pop-ups and try again.");
        URL.revokeObjectURL(url);
        return;
      }

      // Keep the object URL available while the PDF viewer loads.
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setViewing("");
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Hospital Verification"
        subtitle="Review submitted hospital licence documents and manage verification requests."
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

      <div className={styles.overview}>
        <div className={styles.overviewIcon}>
          <ShieldCheck size={23} />
        </div>

        <div className={styles.overviewContent}>
          <span>Pending Verification Queue</span>
          <strong>{rows.length} Hospitals</strong>
          <p>Hospitals waiting for licence review and approval.</p>
        </div>

        <div className={styles.pendingCount}>
          <Clock3 size={17} />
          {rows.length} Pending
        </div>
      </div>

      <section className={styles.contentPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Verification Requests</h2>
            <p>Review hospital details and submitted licence documents.</p>
          </div>

          <span className={styles.recordCount}>
            {rows.length} Records
          </span>
        </div>

        {loading ? (
          <div className={styles.loader}>
            <Loader />
          </div>
        ) : rows.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState title="No pending hospitals" />
          </div>
        ) : (
          <div className={styles.hospitalGrid}>
            {rows.map((hospital) => {
              const id = hospital._id;
              const isBusy = busy === id;
              const isViewing = viewing === id;

              return (
                <article className={styles.hospitalCard} key={id}>
                  <div className={styles.cardTop}>
                    <div className={styles.hospitalIdentity}>
                      <div className={styles.hospitalIcon}>
                        <Building2 size={22} />
                      </div>

                      <div className={styles.hospitalName}>
                        <h3>
                          {hospital.hospitalName ||
                            hospital.name ||
                            "Hospital"}
                        </h3>
                        <span>Hospital Registration</span>
                      </div>
                    </div>

                    <StatusBadge
                      value={hospital.verificationStatus || "pending"}
                    />
                  </div>

                  <div className={styles.details}>
                    <div className={styles.detailRow}>
                      <div className={styles.detailIcon}>
                        <FileText size={16} />
                      </div>
                      <div>
                        <span>Licence Number</span>
                        <strong>{hospital.licenceNo || "—"}</strong>
                      </div>
                    </div>

                    <div className={styles.detailRow}>
                      <div className={styles.detailIcon}>
                        <MapPin size={16} />
                      </div>
                      <div>
                        <span>Hospital</span>
                        <strong>
                          {hospital.hospitalName ||
                            hospital.name ||
                            "—"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.viewButton}
                    onClick={() => view(id)}
                    disabled={isViewing || isBusy}
                  >
                    {isViewing ? (
                      <RefreshCw size={16} className={styles.spin} />
                    ) : (
                      <Eye size={16} />
                    )}
                    {isViewing ? "Opening PDF..." : "View Licence PDF"}
                  </button>

                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      className={styles.rejectButton}
                      onClick={() => action(id, false)}
                      disabled={isBusy || isViewing}
                    >
                      <XCircle size={16} />
                      {isBusy ? "Processing..." : "Reject"}
                    </button>

                    <button
                      type="button"
                      className={styles.approveButton}
                      onClick={() => action(id, true)}
                      disabled={isBusy || isViewing}
                    >
                      <CheckCircle2 size={16} />
                      {isBusy ? "Processing..." : "Approve"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
