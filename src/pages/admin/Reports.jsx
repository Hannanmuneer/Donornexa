
import { useState } from "react";
import {
  Download,
  FileSpreadsheet,
  ClipboardList,
  Droplet,
  Package,
  Users,
  History,
  RefreshCw
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import Alert from "../../components/common/Alert";
import { downloadAdminReport } from "../../services/adminApi";

import styles from "./Reports.module.css";

const reports = [
  {
    key: "blood-requests",
    label: "Blood Requests",
    description: "Export hospital blood request records.",
    icon: ClipboardList,
    color: "red"
  },
  {
    key: "donations",
    label: "Donations",
    description: "Export recorded donation history and details.",
    icon: Droplet,
    color: "green"
  },
  {
    key: "inventory",
    label: "Blood Inventory",
    description: "Export available blood inventory records.",
    icon: Package,
    color: "blue"
  },
  {
    key: "users",
    label: "Users",
    description: "Export registered user account records.",
    icon: Users,
    color: "purple"
  },
  {
    key: "audit-logs",
    label: "Audit Logs",
    description: "Export recorded system audit activities.",
    icon: History,
    color: "amber"
  }
];

export default function Reports() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const download = async (key) => {
    setBusy(key);
    setError("");

    try {
      await downloadAdminReport(key);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err.message ||
        "Report download failed"
      );
    } finally {
      setBusy("");
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Reports & Exports"
        subtitle="Generate and download reports from DonorNexa records."
      />

      {error && <Alert>{error}</Alert>}

      <div className={styles.overview}>
        <div className={styles.overviewIcon}>
          <FileSpreadsheet size={24} />
        </div>

        <div className={styles.overviewText}>
          <strong>Data Export Center</strong>
          <p>
            Select a report below to download its available records in CSV format.
          </p>
        </div>

        <span className={styles.formatBadge}>
          CSV FORMAT
        </span>
      </div>

      <section className={styles.reportSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Available Reports</h2>
            <p>Choose a category to export its records.</p>
          </div>

          <span className={styles.reportCount}>
            {reports.length} Reports
          </span>
        </div>

        <div className={styles.reportGrid}>
          {reports.map((report) => {
            const Icon = report.icon;
            const isBusy = busy === report.key;

            return (
              <article
                className={styles.reportCard}
                key={report.key}
              >
                <div className={styles.cardTop}>
                  <div
                    className={`${styles.reportIcon} ${
                      styles[report.color]
                    }`}
                  >
                    <Icon size={23} />
                  </div>

                  <span className={styles.fileType}>
                    CSV
                  </span>
                </div>

                <div className={styles.cardContent}>
                  <h3>{report.label}</h3>
                  <p>{report.description}</p>
                </div>

                <div className={styles.cardFooter}>
                  <span>
                    <FileSpreadsheet size={14} />
                    Spreadsheet export
                  </span>

                  <button
                    type="button"
                    className={styles.downloadButton}
                    onClick={() => download(report.key)}
                    disabled={Boolean(busy)}
                  >
                    {isBusy ? (
                      <>
                        <RefreshCw
                          size={15}
                          className={styles.spin}
                        />
                        Preparing...
                      </>
                    ) : (
                      <>
                        <Download size={15} />
                        Download
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
