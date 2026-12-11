
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Check,
  Clock3,
  RefreshCw,
  Inbox
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import EmptyState from "../../components/common/EmptyState";
import {
  getErrorMessage,
  formatDate
} from "../../utils/format";

import styles from "./Notifications.module.css";

export default function Notifications() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState("");
  const [markingAll, setMarkingAll] = useState(false);

  const load = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);

    setError("");

    try {
      const response = await api.get("/notifications");

      setRows(
        response.data.notifications ||
        response.data.data ||
        []
      );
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

  const unreadCount = rows.filter(
    (notification) => !notification.isRead
  ).length;

  const readCount = rows.length - unreadCount;

  const markAsRead = async (id) => {
    setError("");
    setSuccess("");
    setBusyId(id);

    try {
      await api.patch(`/notifications/${id}/read`);

      setRows((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setSuccess("Notification marked as read.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const markAllAsRead = async () => {
    if (!unreadCount || markingAll) return;

    setError("");
    setSuccess("");
    setMarkingAll(true);

    try {
      await api.patch("/notifications/read-all");

      setRows((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );

      setSuccess("All notifications marked as read.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated with your hospital activities and donor responses."
        action={
          <button
            type="button"
            className={styles.markAllButton}
            onClick={markAllAsRead}
            disabled={!unreadCount || markingAll}
          >
            <CheckCheck size={17} />
            {markingAll ? "Updating..." : "Mark all read"}
          </button>
        }
      />

      {error && <Alert>{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.totalIcon}`}>
            <Bell size={21} />
          </div>
          <div>
            <span>Total Notifications</span>
            <strong>{rows.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.unreadIcon}`}>
            <Clock3 size={21} />
          </div>
          <div>
            <span>Unread</span>
            <strong>{unreadCount}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.readIcon}`}>
            <Check size={21} />
          </div>
          <div>
            <span>Read</span>
            <strong>{readCount}</strong>
          </div>
        </article>
      </section>

      <section className={styles.notificationSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>All Notifications</h2>
            <p>
              {unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}.`
                : "You are up to date with all notifications."}
            </p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => load(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spinning : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <Loader />
        ) : rows.length === 0 ? (
          <div className={styles.emptyWrapper}>
            <EmptyState
              title="You're all caught up"
              description="New notifications will appear here when there are updates."
            />
          </div>
        ) : (
          <div className={styles.notificationList}>
            {rows.map((notification) => {
              const unread = !notification.isRead;

              return (
                <article
                  key={notification._id}
                  className={`${styles.notificationItem} ${
                    unread ? styles.unread : styles.read
                  }`}
                >
                  <div
                    className={`${styles.notificationIcon} ${
                      unread ? styles.unreadNotificationIcon : ""
                    }`}
                  >
                    <Bell size={19} />
                  </div>

                  <div className={styles.notificationContent}>
                    <div className={styles.titleRow}>
                      <h3>
                        {notification.title ||
                          notification.type ||
                          "Notification"}
                      </h3>

                      {unread && (
                        <span className={styles.unreadBadge}>
                          Unread
                        </span>
                      )}
                    </div>

                    <p>
                      {notification.message ||
                        notification.description ||
                        "You have a new update."}
                    </p>

                    <span className={styles.date}>
                      <Clock3 size={13} />
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>

                  {unread && (
                    <button
                      type="button"
                      className={styles.readButton}
                      onClick={() => markAsRead(notification._id)}
                      disabled={busyId === notification._id}
                    >
                      <Check size={15} />
                      {busyId === notification._id
                        ? "Updating..."
                        : "Mark read"}
                    </button>
                  )}

                  {!unread && (
                    <span className={styles.readLabel}>
                      <CheckCheck size={15} />
                      Read
                    </span>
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
