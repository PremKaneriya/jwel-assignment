import {
  Bell,
  CalendarPlus,
  ChevronRight,
  Download,
  Plus,
  RefreshCcw,
  Search,
  Settings,
  Sparkles
} from "@/components/icons";
import type { IconComponent } from "@/components/icons";

import {
  apiChecklist,
  bookingRows,
  endpointRows,
  eventRows,
  leaves,
  metrics,
  navItems,
  reportTiles,
  roleCards,
  serviceRows,
  slotRows
} from "@/lib/mock-dashboard";

function statusClass(status: string) {
  return `status-pill status-${status}`;
}

function MetricIcon({ accent, Icon }: { accent: string; Icon: IconComponent }) {
  return (
    <span className={`metric-icon accent-${accent}`}>
      <Icon size={18} />
    </span>
  );
}

export default function Home() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={20} />
          </span>
          <div className="brand-copy">
            <strong>ServiceHub</strong>
            <span>Aggregator Console</span>
          </div>
        </div>

        <nav className="nav-stack" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a className={`nav-item${item.active ? " active" : ""}`} href={`#${item.label.toLowerCase()}`} key={item.label}>
                <Icon size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <span>Signed in as</span>
          <strong>Platform Admin</strong>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div>
            <h1 className="page-title">Operations Dashboard</h1>
            <p className="page-subtitle">Live booking flow, provider availability, payments, and reports.</p>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Search">
              <Search size={18} />
            </button>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <button className="ghost-button" type="button">
              <RefreshCcw size={17} />
              Sync
            </button>
            <button className="command-button" type="button">
              <CalendarPlus size={17} />
              New Booking
            </button>
          </div>
        </header>

        <div className="dashboard-grid">
          <section className="kpi-grid" aria-label="Metrics">
            {metrics.map((metric) => (
              <article className="metric" key={metric.label}>
                <div className="metric-head">
                  <span className="metric-label">{metric.label}</span>
                  <MetricIcon accent={metric.accent} Icon={metric.icon} />
                </div>
                <strong>{metric.value}</strong>
                <small>{metric.detail}</small>
              </article>
            ))}
          </section>

          <section className="workspace-grid">
            <div className="panel" id="availability">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Slot Capacity</h2>
                  <span className="panel-note">AC Deep Cleaning, 2026-05-18</span>
                </div>
                <button className="ghost-button" type="button">
                  <Settings size={16} />
                  Manage
                </button>
              </div>
              <div className="schedule">
                {slotRows.map((slot) => {
                  const pct = (slot.booked / slot.capacity) * 100;
                  return (
                    <article className={`slot${slot.booked === slot.capacity ? " busy" : ""}`} key={slot.time}>
                      <div className="slot-time">
                        <span>{slot.time}</span>
                        <span>{slot.booked}/{slot.capacity}</span>
                      </div>
                      <strong>{slot.capacity - slot.booked} open</strong>
                      <div className="progress" aria-hidden="true">
                        <span style={{ width: `${pct}%` }} />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="side-stack">
              <div className="panel">
                <div className="panel-header">
                  <h2 className="panel-title">Recent Bookings</h2>
                  <span className="panel-note">Role-scoped queue</span>
                </div>
                <div className="booking-list">
                  {bookingRows.map((booking) => (
                    <article className="booking-item" key={`${booking.customer}-${booking.startsAt}`}>
                      <div className="booking-row">
                        <strong>{booking.customer}</strong>
                        <span className={statusClass(booking.payment)}>{booking.payment}</span>
                      </div>
                      <span className="muted tiny">{booking.service}</span>
                      <div className="booking-row tiny">
                        <span>{booking.startsAt}</span>
                        <strong>{booking.total}</strong>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="two-col">
            <div className="panel" id="services">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Services</h2>
                  <span className="panel-note">Provider-owned catalog</span>
                </div>
                <button className="command-button" type="button">
                  <Plus size={16} />
                  Service
                </button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Provider</th>
                      <th>Price</th>
                      <th>Bookings</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceRows.map((service) => (
                      <tr key={service.title}>
                        <td>
                          <span className="service-cell">
                            <span className="service-dot" style={{ backgroundColor: service.color }} />
                            {service.title}
                          </span>
                        </td>
                        <td>{service.provider}</td>
                        <td>{service.price}</td>
                        <td>{service.bookings}</td>
                        <td>
                          <span className={statusClass(service.status)}>{service.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h2 className="panel-title">Provider Leaves</h2>
                <span className="panel-note">Booking blocked dates</span>
              </div>
              <div className="leave-list">
                {leaves.map((leave) => (
                  <article className="leave-item" key={`${leave.provider}-${leave.date}`}>
                    <strong>{leave.provider}</strong>
                    <span className="muted tiny">{leave.date}</span>
                    <span className="tiny">{leave.reason}</span>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="panel" id="bookings">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Create Booking</h2>
                <span className="panel-note">Capacity, leave dates, and pricing rules apply</span>
              </div>
              <button className="ghost-button" type="button">
                <ChevronRight size={16} />
                Preview Price
              </button>
            </div>
            <form className="form-grid">
              <div className="field wide">
                <label htmlFor="service">Service</label>
                <select id="service" defaultValue="AC Deep Cleaning">
                  {serviceRows.map((service) => (
                    <option key={service.title}>{service.title}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="slot">Slot</label>
                <select id="slot" defaultValue="10:30">
                  {slotRows.map((slot) => (
                    <option key={slot.time}>{slot.time}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="customer">Customer</label>
                <input id="customer" defaultValue="Riya Mehta" />
              </div>
              <div className="field">
                <label htmlFor="booking-date">Date</label>
                <input id="booking-date" type="date" defaultValue="2026-05-18" />
              </div>
              <div className="form-actions">
                <button className="command-button" type="button">
                  <CalendarPlus size={17} />
                  Book Slot
                </button>
              </div>
            </form>
          </section>

          <section className="two-col" id="reports">
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Pricing Rules</h2>
                  <span className="panel-note">Computed at booking time</span>
                </div>
                <button className="ghost-button" type="button">
                  <Download size={16} />
                  CSV
                </button>
              </div>
              <div className="report-strip">
                {reportTiles.map((tile) => (
                  <article className="report-tile" key={tile.label}>
                    <span className="muted tiny">{tile.label}</span>
                    <strong>{tile.value}</strong>
                    <span className="muted tiny">{tile.detail}</span>
                  </article>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h2 className="panel-title">API Modules</h2>
                <span className="panel-note">Backend status</span>
              </div>
              <div className="api-list">
                {apiChecklist.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article className="api-item" key={item.label}>
                      <div className="api-row">
                        <span className="service-cell">
                          <Icon size={17} />
                          {item.label}
                        </span>
                        <span className={statusClass(item.status)}>{item.status}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="workspace-grid" id="security">
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Role Access</h2>
                  <span className="panel-note">Authorization model used by the API</span>
                </div>
                <span className="status-pill status-active">JWT protected</span>
              </div>
              <div className="role-grid">
                {roleCards.map((card) => (
                  <article className="role-card" key={card.role}>
                    <strong>{card.role}</strong>
                    <span className="muted tiny">{card.scope}</span>
                    <span className="tiny">{card.actions}</span>
                  </article>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h2 className="panel-title">Notifications</h2>
                <span className="panel-note">Redis Pub/Sub stream</span>
              </div>
              <div className="event-list">
                {eventRows.map((event) => (
                  <article className="event-item" key={`${event.event}-${event.time}`}>
                    <div className="booking-row">
                      <strong>{event.event}</strong>
                      <span className={statusClass(event.status)}>{event.status}</span>
                    </div>
                    <span className="muted tiny">{event.target}</span>
                    <span className="tiny">{event.time}</span>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">API Console</h2>
                <span className="panel-note">Developer-facing routes already implemented in Next.js</span>
              </div>
              <a className="ghost-button link-button" href="/api/docs">
                <ChevronRight size={16} />
                Open JSON Docs
              </a>
            </div>
            <div className="endpoint-grid">
              {endpointRows.map((endpoint) => (
                <article className="endpoint-card" key={endpoint.path}>
                  <span className="method-pill">{endpoint.method}</span>
                  <code>{endpoint.path}</code>
                  <span className="muted tiny">{endpoint.note}</span>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
