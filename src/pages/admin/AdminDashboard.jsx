
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Building2,
  ClipboardList,
  Droplet,
  HeartPulse,
  RefreshCw,
  Users,
  TrendingUp,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import Alert from "../../components/common/Alert";
import styles from "./AdminDashboard.module.css";

const numberFormat = (value) =>
  Number(value || 0).toLocaleString();

const percentage = (value) =>
  `${Number(value || 0).toFixed(1)}%`;

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function EmptyChart({ message }) {
  return (
    <div className={styles.emptyChart}>
      <Activity size={24} />
      <p>{message}</p>
    </div>
  );
}

function WeeklyChart({ data }) {
  const chartData = data.slice(-12);
  const maxValue = Math.max(
    1,
    ...chartData.map((item) => Number(item.totalRequests || 0))
  );

  if (!chartData.length) {
    return <EmptyChart message="No weekly request data available yet." />;
  }

  const chartWidth = 720;
  const chartHeight = 250;
  const left = 38;
  const right = 12;
  const top = 18;
  const bottom = 48;

  const plotWidth = chartWidth - left - right;
  const plotHeight = chartHeight - top - bottom;
  const slotWidth = plotWidth / chartData.length;
  const barWidth = Math.min(34, slotWidth * 0.55);

  return (
    <div className={styles.chartContainer}>
      <div className={styles.chartSummary}>
        <div>
          <span>Total requests in displayed weeks</span>
          <strong>
            {numberFormat(
              chartData.reduce(
                (sum, item) => sum + Number(item.totalRequests || 0),
                0
              )
            )}
          </strong>
        </div>
        <span className={styles.chartLegend}>
          <i className={styles.requestLegend} />
          Blood requests
        </span>
      </div>

      <div className={styles.svgChart}>
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Weekly blood request bar chart"
        >
          {[0, 1, 2, 3, 4].map((line) => {
            const y = top + (plotHeight / 4) * line;

            return (
              <g key={line}>
                <line
                  x1={left}
                  y1={y}
                  x2={chartWidth - right}
                  y2={y}
                  stroke="#E8EDF3"
                  strokeDasharray="4 5"
                />
                <text
                  x={left - 9}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                >
                  {Math.round(maxValue * (1 - line / 4))}
                </text>
              </g>
            );
          })}

          {chartData.map((item, index) => {
            const value = Number(item.totalRequests || 0);
            const height = (value / maxValue) * plotHeight;
            const x =
              left + index * slotWidth + (slotWidth - barWidth) / 2;
            const y = top + plotHeight - height;

            return (
              <g key={`${item.label}-${index}`}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(value > 0 ? 2 : 0, height)}
                  rx="5"
                  fill="#E63946"
                >
                  <title>
                    {item.label}: {value} requests,{" "}
                    {numberFormat(item.totalUnitsRequested)} units
                  </title>
                </rect>

                <text
                  x={x + barWidth / 2}
                  y={chartHeight - 22}
                  textAnchor="middle"
                  fontSize={chartData.length > 8 ? "9" : "10"}
                  fill="#64748B"
                >
                  {item.label?.replace(/^\d{4}-/, "") || ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.chartFooter}>
        <span>Weekly request volume</span>
        <span>
          {numberFormat(
            chartData.reduce(
              (sum, item) =>
                sum + Number(item.totalUnitsRequested || 0),
              0
            )
          )}{" "}
          units requested
        </span>
      </div>
    </div>
  );
}

function BloodGroupChart({ data }) {
  if (!data.length) {
    return <EmptyChart message="No blood group analytics available." />;
  }

  const maxValue = Math.max(
    1,
    ...data.flatMap((item) => [
      Number(item.totalUnitsRequested || 0),
      Number(item.totalUnitsFulfilled || 0),
      Number(item.totalUnitsAvailable || 0),
    ])
  );

  const chartWidth = 720;
  const chartHeight = 330;
  const left = 36;
  const right = 12;
  const top = 25;
  const bottom = 45;
  const plotWidth = chartWidth - left - right;
  const plotHeight = chartHeight - top - bottom;
  const slotWidth = plotWidth / data.length;
  const barWidth = Math.min(13, slotWidth * 0.2);

  const series = [
    {
      key: "totalUnitsRequested",
      color: "#E63946",
      label: "Requested",
    },
    {
      key: "totalUnitsFulfilled",
      color: "#10B981",
      label: "Fulfilled",
    },
    {
      key: "totalUnitsAvailable",
      color: "#0B192C",
      label: "Available",
    },
  ];

  return (
    <div className={styles.chartContainer}>
      <div className={styles.legendGroup}>
        {series.map((item) => (
          <span key={item.key}>
            <i style={{ background: item.color }} />
            {item.label}
          </span>
        ))}
      </div>

      <div className={styles.svgChart}>
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Blood group demand and supply chart"
        >
          {[0, 1, 2, 3, 4].map((line) => {
            const y = top + (plotHeight / 4) * line;

            return (
              <g key={line}>
                <line
                  x1={left}
                  y1={y}
                  x2={chartWidth - right}
                  y2={y}
                  stroke="#E8EDF3"
                  strokeDasharray="4 5"
                />
                <text
                  x={left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                >
                  {Math.round(maxValue * (1 - line / 4))}
                </text>
              </g>
            );
          })}

          {data.map((item, index) => {
            const groupCenter =
              left + index * slotWidth + slotWidth / 2;

            return (
              <g key={item.bloodGroup}>
                {series.map((itemSeries, seriesIndex) => {
                  const value = Number(item[itemSeries.key] || 0);
                  const height = (value / maxValue) * plotHeight;
                  const x =
                    groupCenter -
                    (barWidth * 3) / 2 +
                    seriesIndex * barWidth;
                  const y = top + plotHeight - height;

                  return (
                    <rect
                      key={itemSeries.key}
                      x={x}
                      y={y}
                      width={barWidth - 2}
                      height={Math.max(value > 0 ? 2 : 0, height)}
                      rx="3"
                      fill={itemSeries.color}
                    >
                      <title>
                        {item.bloodGroup} - {itemSeries.label}: {value} units
                      </title>
                    </rect>
                  );
                })}

                <text
                  x={groupCenter}
                  y={chartHeight - 19}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#475569"
                >
                  {item.bloodGroup}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.chartFooter}>
        <span>Comparison across all 8 blood groups</span>
        <span>Units</span>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail, accent }) {
  return (
    <article className={styles.statCard}>
      <div className={styles.statTop}>
        <span className={styles.statLabel}>{label}</span>
        <span className={styles.statIcon} data-accent={accent}>
          <Icon size={20} />
        </span>
      </div>

      <strong className={styles.statValue}>{value}</strong>
      <span className={styles.statDetail}>{detail}</span>
    </article>
  );
}

function ActivityItem({ item }) {
  return (
    <article className={styles.activityItem}>
      <div className={styles.activityIcon}>
        {item.type === "donation" ? (
          <Droplet size={17} />
        ) : item.type === "hospital" ? (
          <Building2 size={17} />
        ) : (
          <ClipboardList size={17} />
        )}
      </div>

      <div className={styles.activityContent}>
        <strong>{item.action}</strong>
        <span>{item.detail || "System activity"}</span>
      </div>

      <time>{formatDate(item.date)}</time>
    </article>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activities, setActivities] = useState([]);
  const [fulfillment, setFulfillment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [sectionErrors, setSectionErrors] = useState([]);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setSectionErrors([]);

    try {
      const results = await Promise.allSettled([
        api.get("/admin/dashboard"),
        api.get("/admin/analytics/weekly-requests"),
        api.get("/admin/analytics/blood-groups"),
        api.get("/admin/analytics/fulfillment"),
        api.get("/admin/recent-activities"),
      ]);

      const failedSections = [];

      const [statsResult, weeklyResult, groupsResult, fulfillmentResult, activityResult] =
        results;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value.data.stats || null);
      } else {
        setStats(null);
        setError("Dashboard statistics could not be loaded.");
      }

      if (weeklyResult.status === "fulfilled") {
        setWeekly(weeklyResult.value.data.analytics || []);
      } else {
        setWeekly([]);
        failedSections.push("Weekly requests");
      }

      if (groupsResult.status === "fulfilled") {
        setGroups(groupsResult.value.data.analytics || []);
      } else {
        setGroups([]);
        failedSections.push("Blood group analytics");
      }

      if (fulfillmentResult.status === "fulfilled") {
        setFulfillment(fulfillmentResult.value.data.analytics || null);
      } else {
        setFulfillment(null);
        failedSections.push("Fulfilment analytics");
      }

      if (activityResult.status === "fulfilled") {
        const source = activityResult.value.data.activities || {};

        const requestActivities = (source.bloodRequests || []).map((item) => ({
          id: item._id,
          type: "request",
          action: `Blood request ${item.status || "updated"}`,
          detail: item.hospitalId?.hospitalName || "Hospital request",
          date: item.updatedAt || item.createdAt,
        }));

        const donationActivities = (source.donations || []).map((item) => ({
          id: item._id,
          type: "donation",
          action: "Donation recorded",
          detail: item.hospitalId?.hospitalName || "Donation activity",
          date: item.updatedAt || item.createdAt,
        }));

        const hospitalActivities = (source.hospitalVerifications || []).map(
          (item) => ({
            id: item._id,
            type: "hospital",
            action: `Hospital ${item.verificationStatus || "updated"}`,
            detail: item.hospitalName || "Hospital verification",
            date: item.updatedAt || item.createdAt,
          })
        );

        const combined = [
          ...requestActivities,
          ...donationActivities,
          ...hospitalActivities,
        ];

        combined.sort(
          (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
        );

        setActivities(combined.slice(0, 8));
      } else {
        setActivities([]);
        failedSections.push("Recent activities");
      }

      setSectionErrors(failedSections);
    } catch {
      setError("Unable to load the admin dashboard. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <Loader label="Loading administration dashboard..." />;
  }

  const s = stats || {};
  const f = fulfillment || {};

  const fulfillmentRate = Math.min(
    100,
    Math.max(0, Number(f.fulfillmentRate || 0))
  );

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <PageHeader
          title="Admin Dashboard"
          subtitle="Monitor DonorNexa operations, requests and blood inventory."
        />

        <button
          className={styles.refreshButton}
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <Alert>{error}</Alert>}

      {sectionErrors.length > 0 && (
        <div className={styles.partialWarning}>
          <AlertCircle size={17} />
          Some analytics could not be loaded: {sectionErrors.join(", ")}.
        </div>
      )}

      <div className={styles.sectionIntro}>
        <div>
          <span className={styles.sectionEyebrow}>SYSTEM OVERVIEW</span>
          <h2>Platform at a glance</h2>
        </div>
        <span className={styles.liveLabel}>
          <i />
          Live backend data
        </span>
      </div>

      <section className={styles.statGrid}>
        <StatCard
          icon={Users}
          label="Registered donors"
          value={numberFormat(s.donors?.total)}
          detail="Donor accounts"
          accent="red"
        />

        <StatCard
          icon={Building2}
          label="Hospitals"
          value={numberFormat(s.hospitals?.total)}
          detail={`${numberFormat(s.hospitals?.pending)} pending verification`}
          accent="navy"
        />

        <StatCard
          icon={ClipboardList}
          label="Blood requests"
          value={numberFormat(s.bloodRequests?.total)}
          detail={`${numberFormat(s.bloodRequests?.active)} active requests`}
          accent="amber"
        />

        <StatCard
          icon={HeartPulse}
          label="Donations"
          value={numberFormat(s.donations?.total)}
          detail={`${numberFormat(s.donations?.totalUnits)} units recorded`}
          accent="green"
        />

        <StatCard
          icon={Droplet}
          label="Available inventory"
          value={numberFormat(s.inventory?.totalUnits)}
          detail="Units across hospitals"
          accent="red"
        />

        <StatCard
          icon={CheckCircle2}
          label="Fulfilment rate"
          value={fulfillment ? percentage(fulfillmentRate) : "—"}
          detail={`${numberFormat(f.totalUnitsFulfilled)} of ${numberFormat(
            f.totalUnitsRequested
          )} units fulfilled`}
          accent="green"
        />
      </section>

      <section className={styles.analyticsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>REQUEST ANALYTICS</span>
            <h2>Weekly blood requests</h2>
            <p>Actual requests grouped by ISO week from MongoDB.</p>
          </div>
          <span className={styles.headingIcon}>
            <TrendingUp size={20} />
          </span>
        </div>

        <div className={styles.chartPanel}>
          <WeeklyChart data={weekly} />
        </div>
      </section>

      <section className={styles.analyticsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>BLOOD SUPPLY ANALYSIS</span>
            <h2>Demand vs available inventory</h2>
            <p>Compare requested, fulfilled and available units by blood group.</p>
          </div>
          <span className={styles.headingIcon}>
            <Droplet size={20} />
          </span>
        </div>

        <div className={styles.chartPanel}>
          <BloodGroupChart data={groups} />
        </div>
      </section>

      <section className={styles.bottomGrid}>
        <div className={styles.fulfillmentPanel}>
          <div className={styles.panelHeading}>
            <div>
              <span className={styles.sectionEyebrow}>PERFORMANCE</span>
              <h2>Overall fulfilment</h2>
            </div>
            <CheckCircle2 size={21} />
          </div>

          {fulfillment ? (
            <>
              <div className={styles.fulfillmentContent}>
                <div
                  className={styles.progressRing}
                  style={{
                    background: `conic-gradient(#10B981 ${fulfillmentRate * 3.6}deg, #E9EEF3 0deg)`,
                  }}
                >
                  <div>
                    <strong>{percentage(fulfillmentRate)}</strong>
                    <span>Fulfilled</span>
                  </div>
                </div>

                <div className={styles.fulfillmentNumbers}>
                  <div>
                    <span>Requested units</span>
                    <strong>{numberFormat(f.totalUnitsRequested)}</strong>
                  </div>
                  <div>
                    <span>Fulfilled units</span>
                    <strong>{numberFormat(f.totalUnitsFulfilled)}</strong>
                  </div>
                  <div>
                    <span>Total requests</span>
                    <strong>{numberFormat(f.totalRequests)}</strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <EmptyChart message="Fulfilment data is unavailable." />
          )}
        </div>

        <div className={styles.activityPanel}>
          <div className={styles.panelHeading}>
            <div>
              <span className={styles.sectionEyebrow}>LATEST UPDATES</span>
              <h2>Recent activities</h2>
            </div>
            <Clock3 size={21} />
          </div>

          {activities.length > 0 ? (
            <div className={styles.activityList}>
              {activities.map((item, index) => (
                <ActivityItem
                  key={item.id || `${item.type}-${index}`}
                  item={item}
                />
              ))}
            </div>
          ) : (
            <EmptyChart message="No recent activities available." />
          )}
        </div>
      </section>

      <p className={styles.disclaimer}>
        Dashboard figures are operational summaries. Donor eligibility and
        blood compatibility must be confirmed by qualified professionals.
      </p>
    </div>
  );
}
