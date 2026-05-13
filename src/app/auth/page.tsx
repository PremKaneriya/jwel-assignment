import { KeyRound, ShieldCheck, Sparkles, UsersRound } from "@/components/icons";

const demoAccounts = [
  { role: "Admin", email: "admin@example.com", password: "AdminPass123!" },
  { role: "Provider", email: "provider.urbanfix@example.com", password: "Password123!" },
  { role: "Customer", email: "riya@example.com", password: "Password123!" }
];

export default function AuthPage() {
  return (
    <main className="auth-shell">
      <section className="auth-hero">
        <div className="brand auth-brand">
          <span className="brand-mark">
            <Sparkles size={20} />
          </span>
          <div className="brand-copy">
            <strong>ServiceHub</strong>
            <span>Secure service operations</span>
          </div>
        </div>

        <div className="auth-copy">
          <h1>Sign in to manage services, slots, bookings, and payment recovery.</h1>
          <p>
            Mock users are included for the demo seed. The real API stores passwords hashed and
            returns a JWT for role-scoped requests.
          </p>
        </div>

        <div className="auth-feature-grid">
          <article>
            <ShieldCheck size={20} />
            <strong>Role based</strong>
            <span>Admin, provider, and customer permissions.</span>
          </article>
          <article>
            <KeyRound size={20} />
            <strong>JWT session</strong>
            <span>Bearer token or secure cookie auth.</span>
          </article>
          <article>
            <UsersRound size={20} />
            <strong>Demo users</strong>
            <span>Seeded accounts for fast testing.</span>
          </article>
        </div>
      </section>

      <section className="auth-panel">
        <div className="panel auth-form-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Login</h2>
              <span className="panel-note">POST /api/auth/login</span>
            </div>
          </div>
          <form className="auth-form">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" defaultValue="admin@example.com" type="email" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" defaultValue="AdminPass123!" type="password" />
            </div>
            <button className="command-button" type="button">
              <KeyRound size={17} />
              Sign In
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Seed Accounts</h2>
            <span className="panel-note">Mock data</span>
          </div>
          <div className="account-list">
            {demoAccounts.map((account) => (
              <article className="account-item" key={account.email}>
                <div>
                  <strong>{account.role}</strong>
                  <span>{account.email}</span>
                </div>
                <code>{account.password}</code>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
