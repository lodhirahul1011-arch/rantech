import { HomeIcon } from '@/components/HomeIcon';
import type { RanrekHeroItem } from '@/data/ranrek-home-content';

export function DashboardPreview({
  item,
  companyName,
}: {
  item: RanrekHeroItem;
  companyName: string;
}) {
  const data = item.preview;
  const points = data.chartValues
    .map(
      (value, index, values) =>
        `${18 + index * (464 / Math.max(1, values.length - 1))},${142 - value * 1.2}`
    )
    .join(' ');

  return (
    <div className="home-dashboard-wrap">
      <div className="home-dashboard" aria-label={data.workspace}>
        <aside className="home-preview-sidebar">
          <div className="home-preview-brand">
            <span>
              <HomeIcon name="sparkle" />
            </span>
            {companyName}
          </div>
          <div className="home-preview-nav">
            {data.navigation.map((label, index) => (
              <div key={label} className={index === 0 ? 'is-current' : ''}>
                <span className="home-preview-square" />
                {label}
              </div>
            ))}
          </div>
          <div className="home-preview-sidebar-bottom">
            <HomeIcon name={item.icon} />
            <span>{item.subtitle}</span>
          </div>
        </aside>
        <div className="home-preview-main">
          <div className="home-preview-top">
            <span>
              <HomeIcon name="search" />
              {data.search}
            </span>
            <i />
            <span className="home-preview-avatar">{companyName.slice(0, 1)}</span>
          </div>
          <div className="home-preview-body">
            <div className="home-preview-title">
              <div>
                <p>{data.workspace}</p>
                <h3>{data.heading}</h3>
              </div>
              <span className="home-preview-badge">
                <span />
                {item.subtitle}
              </span>
            </div>
            <div className="home-preview-metrics">
              {data.metrics.map((metric, index) => (
                <div key={metric.label}>
                  <span className="home-preview-metric-icon">
                    <HomeIcon name={index === 0 ? item.icon : index === 1 ? 'people' : 'check'} />
                  </span>
                  <p>{metric.label}</p>
                  <strong>{metric.value}</strong>
                  <small>{metric.detail}</small>
                </div>
              ))}
            </div>
            <div className="home-preview-chart">
              <div className="home-preview-chart-title">
                <h4>{data.chartTitle}</h4>
                <span className="home-preview-chart-legend">
                  <i />
                </span>
              </div>
              <svg
                viewBox="0 0 500 165"
                role="img"
                aria-label={data.chartTitle}
                preserveAspectRatio="none"
              >
                {[25, 65, 105, 145].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    x2="500"
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    opacity=".08"
                  />
                ))}
                {points && (
                  <>
                    <polygon points={`18,150 ${points} 482,150`} fill="currentColor" opacity=".06" />
                    <polyline
                      points={points}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    {data.chartValues.map((value, index, values) => (
                      <circle
                        key={index}
                        cx={18 + index * (464 / Math.max(1, values.length - 1))}
                        cy={142 - value * 1.2}
                        r="4"
                        fill="currentColor"
                      />
                    ))}
                  </>
                )}
              </svg>
              <div className="home-preview-chart-labels">
                {data.chartLabels.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
            </div>
            <div className="home-preview-activity">
              <h4>{data.activityTitle}</h4>
              {data.activities.map((activity, index) => (
                <div key={activity.title}>
                  <span className="home-preview-activity-icon">
                    <HomeIcon name={index % 2 === 0 ? 'check' : item.icon} />
                  </span>
                  <span>
                    <b>{activity.title}</b>
                    <small>{activity.detail}</small>
                  </span>
                  <em>{activity.status}</em>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
