
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Droplet,
  Clock3,
  CalendarClock,
  Building2,
  ClipboardList,
  ArrowLeft,
  Send
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";

import { BLOOD_GROUPS, URGENCIES } from "../../utils/constants";
import { getErrorMessage } from "../../utils/format";

import styles from "./CreateRequest.module.css";

export default function CreateRequest() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    bloodGroup: "",
    unitsNeeded: 1,
    urgency: "Normal",
    requiredBy: "",
    ward: "",
    notes: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);

  useEffect(() => {
    api
      .get("/hospitals/profile")
      .then((r) => setHospital(r.data.hospital || null))
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const change = (e) => {
    setForm((v) => ({
      ...v,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (hospital?.verificationStatus !== "approved") {
      setError("Only an approved hospital can create a blood request.");
      return;
    }

    if (new Date(form.requiredBy) <= new Date()) {
      setError("Required-by date must be in the future.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      await api.post("/blood-requests", {
        ...form,
        unitsNeeded: Number(form.unitsNeeded),
        requiredBy: new Date(form.requiredBy).toISOString()
      });

      nav("/hospital/requests");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Create Blood Request"
        subtitle="Submit a blood requirement for your hospital."
      />

      {error && (
        <div className={styles.topAlert}>
          <Alert>{error}</Alert>
        </div>
      )}

      {!hospital ? (
        <div className={styles.statusCard}>
          <div className={styles.statusIcon}>
            <Building2 size={25} />
          </div>

          <h2>Hospital Profile Required</h2>
          <p>
            Complete your hospital profile before submitting a blood request.
          </p>

          <Link
            to="/hospital/profile"
            className={styles.primaryButton}
          >
            Complete Hospital Profile
          </Link>
        </div>
      ) : hospital.verificationStatus !== "approved" ? (
        <div className={styles.statusCard}>
          <div className={styles.statusIcon}>
            <ClipboardList size={25} />
          </div>

          <h2>Verification Pending</h2>

          <p>
            Your hospital verification status is{" "}
            <strong>{hospital.verificationStatus}</strong>. An administrator
            must approve your uploaded licence before you can create blood
            requests.
          </p>

          <Link
            to="/hospital/licence"
            className={styles.primaryButton}
          >
            Open Licence Page
          </Link>
        </div>
      ) : (
        <form className={styles.formCard} onSubmit={submit}>
          <div className={styles.formHeader}>
            <div className={styles.headerIcon}>
              <Droplet size={23} />
            </div>

            <div>
              <h2>Blood Request Details</h2>
              <p>
                Provide the required blood group and request information.
              </p>
            </div>
          </div>

          <div className={styles.formBody}>
            <div className={styles.sectionHeading}>
              <span>01</span>
              Blood Requirement
            </div>

            <div className={styles.formGrid}>
              <label className={styles.field}>
                <span>Blood Group <b>*</b></span>
                <select
                  name="bloodGroup"
                  required
                  value={form.bloodGroup}
                  onChange={change}
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                <span>Units Required <b>*</b></span>
                <input
                  type="number"
                  min="1"
                  max="100"
                  name="unitsNeeded"
                  value={form.unitsNeeded}
                  onChange={change}
                  required
                />
              </label>

              <label className={styles.field}>
                <span>Urgency Level <b>*</b></span>
                <select
                  name="urgency"
                  value={form.urgency}
                  onChange={change}
                  required
                >
                  {URGENCIES.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                <span>Required By <b>*</b></span>
                <div className={styles.inputWithIcon}>
                  <CalendarClock size={17} />
                  <input
                    type="datetime-local"
                    name="requiredBy"
                    value={form.requiredBy}
                    onChange={change}
                    required
                  />
                </div>
              </label>
            </div>

            <div className={styles.sectionHeading}>
              <span>02</span>
              Hospital Information
            </div>

            <div className={styles.formGrid}>
              <label className={`${styles.field} ${styles.fullWidth}`}>
                <span>Ward / Department <b>*</b></span>
                <div className={styles.inputWithIcon}>
                  <Building2 size={17} />
                  <input
                    name="ward"
                    value={form.ward}
                    onChange={change}
                    placeholder="e.g. Emergency Ward, ICU"
                    required
                  />
                </div>
              </label>

              <label className={`${styles.field} ${styles.fullWidth}`}>
                <span>Additional Notes</span>
                <textarea
                  name="notes"
                  rows="4"
                  maxLength="1000"
                  value={form.notes}
                  onChange={change}
                  placeholder="Add any relevant details about this blood request..."
                />
                <small>{form.notes.length}/1000 characters</small>
              </label>
            </div>
          </div>

          <div className={styles.formFooter}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => nav("/hospital/dashboard")}
            >
              <ArrowLeft size={17} />
              Back
            </button>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={busy}
            >
              <Send size={17} />
              {busy ? "Submitting..." : "Submit Blood Request"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
