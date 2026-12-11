
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Phone,
  FileText,
  Save,
  Plus
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";
import { getErrorMessage } from "../../utils/format";

import styles from "./HospitalProfile.module.css";

export default function HospitalProfile() {
  const [data, setData] = useState({
    hospitalName: "",
    licenceNo: "",
    city: "",
    address: "",
    phone: ""
  });

  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      const [profile, cityResult] = await Promise.allSettled([
        api.get("/hospitals/profile"),
        api.get("/public/cities")
      ]);

      if (!active) return;

      if (profile.status === "fulfilled") {
        const hospital =
          profile.value.data.hospital ||
          profile.value.data.profile ||
          {};

        setData({
          hospitalName: hospital.hospitalName || "",
          licenceNo: hospital.licenceNo || "",
          city: hospital.city?._id || hospital.city || "",
          address: hospital.address || "",
          phone: hospital.phone || ""
        });
      } else if (profile.reason?.response?.status === 404) {
        setCreating(true);
      } else {
        setError(getErrorMessage(profile.reason));
      }

      if (cityResult.status === "fulfilled") {
        setCities(cityResult.value.data.cities || []);
      } else {
        setError((current) =>
          current || getErrorMessage(cityResult.reason)
        );
      }

      setLoading(false);
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    const payload = {
      hospitalName: data.hospitalName,
      licenceNo: data.licenceNo,
      city: data.city,
      address: data.address,
      phone: data.phone
    };

    try {
      if (creating) {
        await api.post("/hospitals/profile", payload);

        setCreating(false);
        setSuccess(
          "Hospital profile created successfully. You can now upload your licence."
        );
      } else {
        await api.put("/hospitals/profile", payload);
        setSuccess("Hospital profile updated successfully.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.page}>
      <PageHeader
        title={creating ? "Create Hospital Profile" : "Hospital Profile"}
        subtitle={
          creating
            ? "Add your hospital details to get started."
            : "View and manage your hospital information."
        }
      />

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.headerIcon}>
            <Building2 size={22} />
          </div>

          <div>
            <h2>{creating ? "Hospital Details" : "Institution Details"}</h2>
            <p>
              {creating
                ? "Enter your hospital information below."
                : "Update your hospital information below."}
            </p>
          </div>
        </div>

        <div className={styles.cardBody}>
          {error && (
            <div className={styles.message}>
              <Alert>{error}</Alert>
            </div>
          )}

          {success && (
            <div className={styles.message}>
              <Alert type="success">{success}</Alert>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="hospitalName">Hospital Name</label>
                <div className={styles.inputWrap}>
                  <Building2 size={18} />
                  <input
                    id="hospitalName"
                    name="hospitalName"
                    value={data.hospitalName}
                    onChange={handleChange}
                    placeholder="Enter hospital name"
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="licenceNo">Licence Number</label>
                <div className={styles.inputWrap}>
                  <FileText size={18} />
                  <input
                    id="licenceNo"
                    name="licenceNo"
                    value={data.licenceNo}
                    onChange={handleChange}
                    placeholder="Enter licence number"
                    required
                    disabled={!creating}
                  />
                </div>
                {!creating && (
                  <span className={styles.hint}>
                    Licence number cannot be changed.
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="city">City</label>
                <div className={styles.inputWrap}>
                  <MapPin size={18} />
                  <select
                    id="city"
                    name="city"
                    value={data.city}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select city</option>
                    {cities.map((city) => (
                      <option key={city._id} value={city._id}>
                        {city.name}, {city.province}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="phone">Contact Number</label>
                <div className={styles.inputWrap}>
                  <Phone size={18} />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={data.phone}
                    onChange={handleChange}
                    placeholder="Enter contact number"
                    required
                  />
                </div>
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="address">Hospital Address</label>
                <div className={styles.inputWrap}>
                  <MapPin size={18} />
                  <input
                    id="address"
                    name="address"
                    value={data.address}
                    onChange={handleChange}
                    placeholder="Enter complete hospital address"
                    required
                  />
                </div>
              </div>
            </div>

            <div className={styles.formFooter}>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={busy}
              >
                {creating ? <Plus size={18} /> : <Save size={18} />}
                {busy
                  ? "Saving..."
                  : creating
                    ? "Create Profile"
                    : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
