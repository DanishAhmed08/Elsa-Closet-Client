import React from 'react';
import './AdminDashboardSkeleton.css';

const AdminDashboardSkeleton = () => {
  return (
    <div className="admin-skeleton-wrapper" aria-label="Loading dashboard...">
      {/* ── ROW 1: 4 KPI STATS CARDS SKELETON ── */}
      <section className="admin-skel-kpi-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="admin-skel-card admin-skel-kpi-card">
            <div className="admin-skel-bone admin-skel-kpi-label" />
            <div className="admin-skel-bone admin-skel-kpi-val" />
            <div className="admin-skel-bone admin-skel-kpi-sub" />
          </div>
        ))}
      </section>

      {/* ── ROW 2: CHART (70%) + KEY METRICS (30%) SKELETON ── */}
      <section className="admin-skel-row admin-skel-row-two">
        {/* Left: Chart Card Skeleton */}
        <div className="admin-skel-card admin-skel-chart-card">
          <div className="admin-skel-chart-header">
            <div>
              <div className="admin-skel-bone admin-skel-chart-title" />
              <div className="admin-skel-bone admin-skel-chart-subtitle" />
            </div>
            <div className="admin-skel-chart-pills">
              <div className="admin-skel-bone admin-skel-pill" />
              <div className="admin-skel-bone admin-skel-pill active" />
              <div className="admin-skel-bone admin-skel-pill" />
              <div className="admin-skel-bone admin-skel-pill" />
            </div>
          </div>

          <div className="admin-skel-chart-legend">
            <div className="admin-skel-bone admin-skel-legend-item" />
            <div className="admin-skel-bone admin-skel-legend-item" />
          </div>

          {/* Shimmering Graph Wave Graphic */}
          <div className="admin-skel-chart-canvas">
            <div className="admin-skel-chart-gridlines">
              <div className="admin-skel-gridline" />
              <div className="admin-skel-gridline" />
              <div className="admin-skel-gridline" />
              <div className="admin-skel-gridline" />
            </div>
            <div className="admin-skel-bone admin-skel-wave-placeholder" />
          </div>
        </div>

        {/* Right: Key Metrics Card Skeleton */}
        <div className="admin-skel-card admin-skel-metrics-card">
          <div className="admin-skel-bone admin-skel-tag" />
          <div className="admin-skel-bone admin-skel-card-title" />
          <div className="admin-skel-bone admin-skel-card-subtitle" />

          <div className="admin-skel-metrics-list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="admin-skel-metric-row">
                <div className="admin-skel-metric-top">
                  <div className="admin-skel-bone admin-skel-metric-name" />
                  <div className="admin-skel-bone admin-skel-metric-num" />
                </div>
                <div className="admin-skel-bone admin-skel-progress-bar" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROW 3: LATEST ORDERS (65%) + TOP PRODUCTS (35%) SKELETON ── */}
      <section className="admin-skel-row admin-skel-row-three">
        {/* Left: Orders Table Skeleton */}
        <div className="admin-skel-card admin-skel-orders-card">
          <div className="admin-skel-card-header-flex">
            <div>
              <div className="admin-skel-bone admin-skel-card-title" />
              <div className="admin-skel-bone admin-skel-card-subtitle" />
            </div>
            <div className="admin-skel-bone admin-skel-view-all" />
          </div>

          <div className="admin-skel-table">
            <div className="admin-skel-thead">
              <div className="admin-skel-bone admin-skel-th" style={{ width: '18%' }} />
              <div className="admin-skel-bone admin-skel-th" style={{ width: '26%' }} />
              <div className="admin-skel-bone admin-skel-th" style={{ width: '16%' }} />
              <div className="admin-skel-bone admin-skel-th" style={{ width: '18%' }} />
              <div className="admin-skel-bone admin-skel-th" style={{ width: '18%' }} />
            </div>
            <div className="admin-skel-tbody">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="admin-skel-tr">
                  <div className="admin-skel-bone admin-skel-td-pill" style={{ width: '16%' }} />
                  <div className="admin-skel-bone admin-skel-td-text" style={{ width: '24%' }} />
                  <div className="admin-skel-bone admin-skel-td-text" style={{ width: '14%' }} />
                  <div className="admin-skel-bone admin-skel-td-text" style={{ width: '14%' }} />
                  <div className="admin-skel-bone admin-skel-td-status" style={{ width: '18%' }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Top Products Skeleton */}
        <div className="admin-skel-card admin-skel-products-card">
          <div className="admin-skel-card-header-flex">
            <div>
              <div className="admin-skel-bone admin-skel-tag" />
              <div className="admin-skel-bone admin-skel-card-title" />
              <div className="admin-skel-bone admin-skel-card-subtitle" />
            </div>
            <div className="admin-skel-bone admin-skel-view-all" />
          </div>

          <div className="admin-skel-products-list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="admin-skel-product-item">
                <div className="admin-skel-bone admin-skel-product-thumb" />
                <div className="admin-skel-product-meta">
                  <div className="admin-skel-bone admin-skel-product-name" />
                  <div className="admin-skel-bone admin-skel-product-stats" />
                </div>
                <div className="admin-skel-bone admin-skel-product-rank" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROW 4: FEEDBACK CAROUSEL (60%) + QUICK STATS (40%) SKELETON ── */}
      <section className="admin-skel-row admin-skel-row-four">
        {/* Left: Feedback Skeleton */}
        <div className="admin-skel-card admin-skel-feedback-card">
          <div className="admin-skel-bone admin-skel-tag" />
          <div className="admin-skel-bone admin-skel-card-title" />
          <div className="admin-skel-bone admin-skel-card-subtitle" />

          <div className="admin-skel-feedback-body">
            <div className="admin-skel-bone admin-skel-stars" />
            <div className="admin-skel-bone admin-skel-quote-line" style={{ width: '92%' }} />
            <div className="admin-skel-bone admin-skel-quote-line" style={{ width: '78%' }} />
            <div className="admin-skel-feedback-footer">
              <div className="admin-skel-feedback-author-box">
                <div className="admin-skel-bone admin-skel-avatar-mini" />
                <div className="admin-skel-bone admin-skel-author-name" />
              </div>
              <div className="admin-skel-bone admin-skel-feedback-date" />
            </div>
          </div>
        </div>

        {/* Right: Quick Stats Skeleton */}
        <div className="admin-skel-card admin-skel-glance-card">
          <div className="admin-skel-bone admin-skel-tag" />
          <div className="admin-skel-bone admin-skel-card-title" />
          <div className="admin-skel-bone admin-skel-card-subtitle" />

          <div className="admin-skel-glance-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="admin-skel-glance-item">
                <div className="admin-skel-bone admin-skel-glance-num" />
                <div className="admin-skel-bone admin-skel-glance-desc" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardSkeleton;
