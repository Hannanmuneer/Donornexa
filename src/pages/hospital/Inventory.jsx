
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Droplet,
  Package,
  Save,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import { BLOOD_GROUPS } from "../../utils/constants";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import { getErrorMessage } from "../../utils/format";

import styles from "./Inventory.module.css";

export default function Inventory() {
  const [rows, setRows] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verification, setVerification] = useState("");
  const [savingGroup, setSavingGroup] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

    try {
      const [inventory, profile] = await Promise.all([
        api.get("/inventory"),
        api.get("/hospitals/profile"),
      ]);

      const list = inventory.data.inventory || [];

      setRows(list);

      const map = {};
      BLOOD_GROUPS.forEach((group) => {
        const item = list.find((entry) => entry.bloodGroup === group);
        map[group] = item ? item.unitsAvailable : 0;
      });

      setValues(map);
      setVerification(profile.data.hospital?.verificationStatus || "");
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

  const save = async (group) => {
    setError("");
    setSuccess("");
    setSavingGroup(group);

    try {
      await api.put("/inventory", {
        bloodGroup: group,
        unitsAvailable: Number(values[group] || 0),
      });

      setSuccess(`${group} inventory updated successfully.`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSavingGroup("");
    }
  };

  const totalUnits = rows.reduce(
    (total, item) => total + Number(item.unitsAvailable || 0),
    0
  );

  const stockedGroups = BLOOD_GROUPS.filter(
    (group) => Number(values[group] || 0) > 0
  ).length;

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Blood Inventory"
        subtitle="Manage available blood stock across all blood groups."
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      {verification !== "approved" && (
        <div className={styles.verificationAlert}>
          <div className={styles.alertIcon}>
            <AlertCircle size={20} />
          </div>

          <div className={styles.alertContent}>
            <strong>Hospital approval required</strong>
            <p>
              Your hospital must be approved before you can update inventory.
            </p>
            <Link to="/hospital/licence">
              Open licence page <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}

      <div className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={21} />
          </div>
          <div>
            <span>Total Available Units</span>
            <strong>{totalUnits}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.redIcon}`}>
            <Droplet size={21} />
          </div>
          <div>
            <span>Blood Groups in Stock</span>
            <strong>{stockedGroups} / {BLOOD_GROUPS.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Hospital Status</span>
            <strong className={styles.statusValue}>
              {verification
                ? verification.charAt(0).toUpperCase() +
                  verification.slice(1)
                : "Unavailable"}
            </strong>
          </div>
        </article>
      </div>

      <div className={styles.sectionHeader}>
        <div>
          <h2>Stock by Blood Group</h2>
          <p>Update the available units for each blood group.</p>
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

      <div className={styles.inventoryGrid}>
        {BLOOD_GROUPS.map((group) => {
          const units = Number(values[group] || 0);
          const isSaving = savingGroup === group;

          return (
            <article className={styles.inventoryCard} key={group}>
              <div className={styles.cardTop}>
                <div className={styles.bloodIcon}>
                  <Droplet size={21} />
                </div>

                <span
                  className={`${styles.stockBadge} ${
                    units > 0 ? styles.inStock : styles.outOfStock
                  }`}
                >
                  {units > 0 ? "In Stock" : "Out of Stock"}
                </span>
              </div>

              <div className={styles.groupInfo}>
                <span>Blood Group</span>
                <h3>{group}</h3>
              </div>

              <label className={styles.inputLabel} htmlFor={`stock-${group}`}>
                Available Units
              </label>

              <div className={styles.inputWrapper}>
                <input
                  id={`stock-${group}`}
                  type="number"
                  min="0"
                  step="1"
                  value={values[group] ?? 0}
                  disabled={verification !== "approved" || Boolean(savingGroup)}
                  onChange={(e) =>
                    setValues((previous) => ({
                      ...previous,
                      [group]: e.target.value,
                    }))
                  }
                />
                <span>Units</span>
              </div>

              <button
                type="button"
                className={styles.saveButton}
                disabled={
                  verification !== "approved" ||
                  Boolean(savingGroup) ||
                  values[group] === "" ||
                  !Number.isInteger(Number(values[group])) ||
                  Number(values[group]) < 0
                }
                onClick={() => save(group)}
              >
                {isSaving ? (
                  <>
                    <RefreshCw size={16} className={styles.spinning} />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Stock
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
