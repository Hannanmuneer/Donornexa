
import { useEffect, useState } from "react";
import {
  Camera,
  UserRound,
  Droplet,
  CalendarDays,
  Weight,
  MapPin,
  Phone,
  CreditCard,
  Save,
  Upload,
  CheckCircle2,
  Clock3,
  X
} from "lucide-react";

import api from "../../services/api";
import { API_BASE_URL, BLOOD_GROUPS } from "../../utils/constants";
import {
  getErrorMessage,
  formatDate
} from "../../utils/format";

import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import Loader from "../../components/common/Loader";

import styles from "./DonorProfile.module.css";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

const isValidPhoto = (file) => {
  if (!file) return false;

  const validExtension = /\.(jpg|jpeg|jfif|png)$/i.test(file.name);
  const validMimeType = ["image/jpeg", "image/png"].includes(file.type);

  return validExtension && validMimeType;
};

export default function DonorProfile() {
  const [data, setData] = useState({
    bloodGroup: "",
    dateOfBirth: "",
    weight: "",
    city: "",
    phone: "",
    cnic: "",
    photo: ""
  });

  const [cities, setCities] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [busy, setBusy] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const load = async () => {
    setError("");

    const [profile, cityResult] = await Promise.allSettled([
      api.get("/donors/profile"),
      api.get("/public/cities")
    ]);

    if (profile.status === "fulfilled") {
      const donor = profile.value.data.donor || {};

      setData((previous) => ({
        ...previous,
        ...donor,
        city: donor.city?._id || donor.city || "",
        dateOfBirth: donor.dateOfBirth
          ? String(donor.dateOfBirth).slice(0, 10)
          : ""
      }));

      setEligibility(profile.value.data.eligibility || null);
      setCreating(false);
    } else if (profile.reason?.response?.status === 404) {
      setCreating(true);
    } else {
      setError(getErrorMessage(profile.reason));
    }

    if (cityResult.status === "fulfilled") {
      setCities(cityResult.value.data.cities || []);
    } else {
      setError((previous) =>
        previous || getErrorMessage(cityResult.reason)
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [photoFile]);

  const change = (event) => {
    const { name, value } = event.target;

    setData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) return;

    if (!isValidPhoto(file)) {
      setPhotoFile(null);
      event.target.value = "";
      setError("Please select a valid JPG, JPEG, JFIF or PNG image.");
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoFile(null);
      event.target.value = "";
      setError("Photo size must not exceed 2 MB.");
      return;
    }

    setPhotoFile(file);
  };

  const removeSelectedPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview("");

    const input = document.getElementById("donor-profile-photo");

    if (input) input.value = "";
  };

  const save = async (event) => {
    event.preventDefault();

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        bloodGroup: data.bloodGroup,
        dateOfBirth: data.dateOfBirth,
        weight: Number(data.weight),
        city: data.city,
        phone: data.phone,
        cnic: data.cnic
      };

      if (creating) {
        await api.post("/donors/profile", payload);
        setCreating(false);
        setSuccess("Donor profile created successfully.");
      } else {
        await api.put("/donors/profile", payload);
        setSuccess("Profile updated successfully.");
      }

      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const upload = async (event) => {
    event.preventDefault();

    if (!photoFile) {
      setError("Please choose a photo first.");
      return;
    }

    if (!isValidPhoto(photoFile)) {
      setError("Please select a valid JPG, JPEG, JFIF or PNG image.");
      return;
    }

    if (photoFile.size > MAX_PHOTO_SIZE) {
      setError("Photo size must not exceed 2 MB.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const body = new FormData();
      body.append("photo", photoFile);

      await api.post("/donors/photo", body);

      setPhotoFile(null);
      setPhotoPreview("");
      setSuccess("Profile photo uploaded successfully.");

      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <Loader label="Loading donor profile..." />;
  }

  const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, "");

  const photoUrl = data.photo
    ? `${backendOrigin}${data.photo}`
    : "";

  const selectedCity = cities.find(
    (city) => city._id === data.city
  );

  return (
    <div className={styles.page}>
      <PageHeader
        title={creating ? "Complete Donor Profile" : "My Profile"}
        subtitle={
          creating
            ? "Add your information to create your donor profile."
            : "Manage your personal and donor information."
        }
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      {!creating && (
        <section className={styles.photoCard}>
          <div className={styles.photoDetails}>
            <div className={styles.photoPreview}>
              {photoPreview || photoUrl ? (
                <img
                  src={photoPreview || photoUrl}
                  alt="Donor profile"
                />
              ) : (
                <UserRound size={35} />
              )}
            </div>

            <div className={styles.photoText}>
              <h2>Profile Photo</h2>
              <p>Upload a clear profile picture for your account.</p>
              <span>JPG, JPEG, JFIF or PNG · Maximum 2 MB</span>
            </div>
          </div>

          <form className={styles.photoForm} onSubmit={upload}>
            <label className={styles.fileButton}>
              <Camera size={17} />
              Choose Photo

              <input
                id="donor-profile-photo"
                type="file"
                accept=".jpg,.jpeg,.jfif,.png,image/jpeg,image/png"
                onChange={handlePhotoChange}
              />
            </label>

            {photoFile && (
              <div className={styles.selectedFile}>
                <span>
                  {photoFile.name}
                  {" · "}
                  {(photoFile.size / 1024).toFixed(0)} KB
                </span>

                <button
                  type="button"
                  onClick={removeSelectedPhoto}
                  aria-label="Remove selected photo"
                  title="Remove selected photo"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <button
              type="submit"
              className={styles.uploadButton}
              disabled={!photoFile || busy}
            >
              <Upload size={16} />
              {busy ? "Uploading..." : "Upload"}
            </button>
          </form>
        </section>
      )}

      <section className={styles.formCard}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionIcon}>
            <UserRound size={20} />
          </div>

          <div>
            <h2>Personal Information</h2>
            <p>
              {creating
                ? "Enter the required details to register as a donor."
                : "Update your registered donor information."}
            </p>
          </div>
        </div>

        <form onSubmit={save}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>
                <Droplet size={15} />
                Blood Group
              </span>

              <select
                name="bloodGroup"
                value={data.bloodGroup || ""}
                onChange={change}
                required
              >
                <option value="">Select blood group</option>

                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>
                <CalendarDays size={15} />
                Date of Birth
              </span>

              <input
                name="dateOfBirth"
                type="date"
                value={data.dateOfBirth || ""}
                onChange={change}
                required
              />
            </label>

            <label className={styles.field}>
              <span>
                <Weight size={15} />
                Weight (kg)
              </span>

              <input
                name="weight"
                type="number"
                min="50"
                step="0.1"
                placeholder="Enter weight"
                value={data.weight ?? ""}
                onChange={change}
                required
              />
            </label>

            <label className={styles.field}>
              <span>
                <MapPin size={15} />
                City
              </span>

              <select
                name="city"
                value={data.city || ""}
                onChange={change}
                required
              >
                <option value="">Select city</option>

                {cities.map((city) => (
                  <option key={city._id} value={city._id}>
                    {city.name}, {city.province}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>
                <Phone size={15} />
                Phone Number
              </span>

              <input
                name="phone"
                type="tel"
                placeholder="03XX-XXXXXXX"
                value={data.phone || ""}
                onChange={change}
                required
              />
            </label>

            <label className={styles.field}>
              <span>
                <CreditCard size={15} />
                CNIC
              </span>

              <input
                name="cnic"
                type="text"
                placeholder="#####-#######-#"
                value={data.cnic || ""}
                onChange={change}
                required
              />
            </label>
          </div>

          {selectedCity && (
            <div className={styles.cityInfo}>
              <MapPin size={15} />
              Selected city: <strong>{selectedCity.name}</strong>
            </div>
          )}

          <div className={styles.formFooter}>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={busy}
            >
              <Save size={17} />

              {busy
                ? "Saving..."
                : creating
                  ? "Create Donor Profile"
                  : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {!creating && eligibility && (
        <section className={styles.eligibilityCard}>
          <div className={styles.sectionHeader}>
            <div className={styles.eligibilityIcon}>
              <CheckCircle2 size={20} />
            </div>

            <div>
              <h2>Preliminary Eligibility</h2>
              <p>Your current portal eligibility summary.</p>
            </div>
          </div>

          <div
            className={`${styles.eligibilityStatus} ${
              eligibility.eligible
                ? styles.eligible
                : styles.review
            }`}
          >
            {eligibility.eligible ? (
              <CheckCircle2 size={19} />
            ) : (
              <Clock3 size={19} />
            )}

            <div>
              <strong>
                {eligibility.eligible
                  ? "Preliminary checks passed"
                  : "Review required"}
              </strong>

              <p>
                {eligibility.eligible
                  ? "Your profile currently meets the portal's preliminary software checks."
                  : (eligibility.reasons || [
                      "Check your profile information."
                    ]).join(" · ")}
              </p>
            </div>
          </div>

          {eligibility.eligibleAgainOn && (
            <div className={styles.eligibleDate}>
              <CalendarDays size={17} />
              <span>Eligible again on</span>

              <strong>
                {formatDate(eligibility.eligibleAgainOn)}
              </strong>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
