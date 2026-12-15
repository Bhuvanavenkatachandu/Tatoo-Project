import { useState } from 'react';
import { setAdminAuthenticated } from '../../utils/storage';

const ADMIN_IDENTIFIERS = ['admin@harshatattoos.com', 'harsha'];
const ADMIN_PASS_CODE = 'harsha-studio-2026';

export default function AdminLogin({ onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanId = identifier.trim().toLowerCase();
    if (!ADMIN_IDENTIFIERS.includes(cleanId) || password !== ADMIN_PASS_CODE) {
      setError('Invalid admin credentials. Please check your username/email and password.');
      return;
    }

    setError('');
    setAdminAuthenticated(cleanId);
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-void zine-grid-bg text-bone flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-wire bg-slab p-8">
        <div className="flex items-center justify-between pb-6 border-b border-wire mb-6">
          <div>
            <div className="font-mono text-xs text-crimson uppercase tracking-widest">PRIVATE STUDIO</div>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-tight mt-1">
              HARSHA<span className="text-crimson">.</span> ADMIN
            </h1>
          </div>
          <span className="font-mono text-[11px] text-ash border border-wire px-2.5 py-1 uppercase">
            SINGLE ADMIN
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <div>
            <label htmlFor="admin-id" className="block font-mono text-xs uppercase text-ash mb-1.5">
              Username or Email
            </label>
            <input
              id="admin-id"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin@harshatattoos.com"
              className="w-full bg-void border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block font-mono text-xs uppercase text-ash mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-void border border-wire text-bone px-3.5 py-2.5 pr-16 text-sm focus:border-crimson focus:ring-0"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[11px] uppercase text-ash hover:text-bone px-2 py-1"
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-crimson border border-crimson bg-crimson/10 p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="bg-crimson hover:bg-crimson-dark text-bone font-mono text-xs font-bold uppercase tracking-widest py-3.5 px-6 transition-colors"
          >
            LOGIN TO STUDIO ↗
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-wire flex items-center justify-between font-mono text-[11px] text-ash">
          <span>CLIENT-SIDE GATE</span>
          <a href="/" className="hover:text-bone uppercase">← PUBLIC SITE</a>
        </div>
      </div>
    </div>
  );
}
