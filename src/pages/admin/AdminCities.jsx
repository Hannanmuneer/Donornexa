
import { useEffect, useState } from "react";
import {
  Pencil,
  RefreshCw,
  Building2,
  MapPin,
  Plus,
  CheckCircle2,
  XCircle,
  X,
  Save
} from "lucide-react";

import {
  adminGet,
  adminPost,
  adminPut,
  adminPatch
} from "../../services/adminApi";

import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import { getErrorMessage } from "../../utils/format";

import styles from "./AdminCities.module.css";

export default function AdminCities() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({
    name: "",
    province: ""
  });

  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await adminGet("cities", { limit: 50 });
      setRows(response.cities || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const resetForm = () => {
    setEditing("");
    setForm({
      name: "",
      province: ""
    });
  };

  const submit = async (event) => {
    event.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      if (editing) {
        await adminPut(`cities/${editing}`, form);
        setSuccess("City updated successfully.");
      } else {
        await adminPost("cities", form);
        setSuccess("City added successfully.");
      }

      resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const edit = (city) => {
    setEditing(city._id);

    setForm({
      name: city.name || "",
      province: city.province || ""
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const toggle = async (city) => {
    setActionBusy(city._id);
    setError("");
    setSuccess("");

    try {
      await adminPatch(`cities/${city._id}/status`, {
        isActive: !city.isActive
      });

      setSuccess(
        city.isActive
          ? "City deactivated successfully."
          : "City activated successfully."
      );

      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionBusy("");
    }
  };

  const activeCount = rows.filter((city) => city.isActive).length;
  const inactiveCount = rows.length - activeCount;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Manage Cities"
        subtitle="Manage the cities and provinces available across DonorNexa."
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
      {success && <Alert type="success">{success}</Alert>}

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blueIcon}`}>
            <Building2 size={21} />
          </div>
          <div>
            <span>Total Cities</span>
            <strong>{rows.length}</strong>
            <small>Loaded city records</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Active Cities</span>
            <strong>{activeCount}</strong>
            <small>Currently available</small>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <XCircle size={21} />
          </div>
          <div>
            <span>Inactive Cities</span>
            <strong>{inactiveCount}</strong>
            <small>Currently unavailable</small>
          </div>
        </div>
      </div>

      <section className={styles.formPanel}>
        <div className={styles.panelHeader}>
          <div className={styles.headerIcon}>
            {editing ? <Pencil size={19} /> : <Plus size={20} />}
          </div>

          <div>
            <h2>{editing ? "Edit City" : "Add New City"}</h2>
            <p>
              {editing
                ? "Update the selected city information."
                : "Add a city and its province to the system."}
            </p>
          </div>
        </div>

        <form className={styles.cityForm} onSubmit={submit}>
          <label className={styles.field}>
            <span>City Name</span>
            <div className={styles.inputWrap}>
              <MapPin size={17} />
              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Enter city name"
                required
              />
            </div>
          </label>

          <label className={styles.field}>
            <span>Province</span>
            <div className={styles.inputWrap}>
              <Building2 size={17} />
              <input
                name="province"
                value={form.province}
                onChange={change}
                placeholder="Enter province"
                required
              />
            </div>
          </label>

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={busy}
            >
              {busy ? (
                <RefreshCw size={16} className={styles.spin} />
              ) : editing ? (
                <Save size={16} />
              ) : (
                <Plus size={17} />
              )}

              {busy
                ? "Saving..."
                : editing
                  ? "Update City"
                  : "Add City"}
            </button>

            {editing && (
              <button
                type="button"
                className={styles.cancelButton}
                onClick={resetForm}
                disabled={busy}
              >
                <X size={16} />
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>City Directory</h2>
            <p>View and manage registered cities.</p>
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
            <div className={styles.emptyIcon}>
              <MapPin size={25} />
            </div>
            <h3>No cities found</h3>
            <p>Add a city using the form above.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>City</th>
                  <th>Province</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((city) => (
                  <tr key={city._id}>
                    <td>
                      <div className={styles.cityCell}>
                        <div className={styles.cityIcon}>
                          <MapPin size={17} />
                        </div>
                        <strong>{city.name}</strong>
                      </div>
                    </td>

                    <td>
                      <span className={styles.province}>
                        {city.province}
                      </span>
                    </td>

                    <td>
                      <StatusBadge
                        value={city.isActive ? "active" : "inactive"}
                      />
                    </td>

                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          className={styles.editButton}
                          onClick={() => edit(city)}
                          disabled={busy || Boolean(actionBusy)}
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className={
                            city.isActive
                              ? styles.deactivateButton
                              : styles.activateButton
                          }
                          onClick={() => toggle(city)}
                          disabled={
                            actionBusy === city._id ||
                            busy
                          }
                        >
                          {actionBusy === city._id ? (
                            <RefreshCw
                              size={14}
                              className={styles.spin}
                            />
                          ) : city.isActive ? (
                            <XCircle size={14} />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}

                          {actionBusy === city._id
                            ? "Updating..."
                            : city.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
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
