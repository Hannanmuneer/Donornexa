
import { useState } from "react";
import {
  FileUp,
  FileCheck2,
  FileText,
  UploadCloud
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import { getErrorMessage } from "../../utils/format";

import styles from "./LicenceUpload.module.css";

export default function LicenceUpload() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Select a PDF licence file.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const body = new FormData();
      body.append("licence", file);

      const r = await api.post("/hospitals/licence", body, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setSuccess(r.data.message || "Licence uploaded successfully.");
      setFile(null);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Hospital Licence"
        subtitle="Upload your hospital licence document for verification."
      />

      <div className={styles.content}>
        <form className={styles.uploadCard} onSubmit={submit}>
          <div className={styles.cardHeader}>
            <div className={styles.headerIcon}>
              <FileUp size={22} />
            </div>

            <div>
              <h2>Upload Licence Document</h2>
              <p>Select your hospital's licence PDF file.</p>
            </div>
          </div>

          <div className={styles.uploadArea}>
            <div className={styles.uploadIcon}>
              <UploadCloud size={30} />
            </div>

            <h3>Choose your licence file</h3>
            <p>
              Select the PDF document stored on your device.
            </p>

            <label
              htmlFor="hospital-licence"
              className={styles.chooseButton}
            >
              <FileText size={17} />
              Browse Files
            </label>

            <input
              id="hospital-licence"
              className={styles.fileInput}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />

            <span className={styles.fileHint}>
              PDF format · Maximum size 5 MB
            </span>
          </div>

          {file && (
            <div className={styles.selectedFile}>
              <div className={styles.fileIcon}>
                <FileCheck2 size={21} />
              </div>

              <div className={styles.fileDetails}>
                <strong>{file.name}</strong>
                <span>Selected document</span>
              </div>

              <FileCheck2
                size={20}
                className={styles.checkIcon}
              />
            </div>
          )}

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

          <button
            type="submit"
            className={styles.uploadButton}
            disabled={busy || !file}
          >
            <FileUp size={18} />
            {busy ? "Uploading..." : "Upload Licence"}
          </button>
        </form>
      </div>
    </div>
  );
}
