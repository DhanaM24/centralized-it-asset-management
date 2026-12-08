import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Package,
  Mail,
  Lock,
  ArrowRight,
  Monitor,
  Wrench,
  Building2,
  ShieldCheck,
  AlertCircle,
  Cpu,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const CAPABILITIES = [
  {
    icon: Building2,
    label: "Branch Network",
    detail: "Head Office & regional branches",
    iconBg: "bg-sky-400/20 text-sky-200 border-sky-300/30",
  },
  {
    icon: Monitor,
    label: "Asset Inventory",
    detail: "Real-time hardware tracking",
    iconBg: "bg-emerald-400/20 text-emerald-200 border-emerald-300/30",
  },
  {
    icon: Wrench,
    label: "Repair Workflow",
    detail: "Inspections & technician dispatch",
    iconBg: "bg-amber-400/20 text-amber-200 border-amber-300/30",
  },
];

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setIsLoading(true);

    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 text-slate-900 flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      {/* Subtle architectural grid & colorful ambient washes */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.4]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 45%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 45%, #000 35%, transparent 100%)",
        }}
      />
      <div className="absolute -top-36 left-1/5 w-[30rem] h-[30rem] bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-36 right-1/5 w-[28rem] h-[28rem] bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Minimal top bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25">
            <Package size={18} />
          </div>
          <div className="leading-tight">
            <span className="font-semibold text-sm tracking-tight text-slate-900 block">
              IT Asset Management
            </span>
            <span className="text-[11px] text-slate-500 block">
              Centralized Support Portal
            </span>
          </div>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur border border-blue-200/70 text-xs text-slate-700 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Head Office · Branch Network</span>
        </div>
      </header>

      {/* Main centered card */}
      <main className="relative z-10 w-full max-w-4xl mx-auto my-6">
        <div className="bg-white rounded-3xl border border-blue-100/80 shadow-[0_24px_60px_-15px_rgba(37,99,235,0.16)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left vibrant gradient & capability panel */}
          <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-9 flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-56 h-56 bg-sky-400/25 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-fuchsia-400/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-100 bg-white/15 backdrop-blur-sm border border-white/20 px-2.5 py-1 rounded-full">
                <Cpu size={12} />
                Unified Operations
              </span>

              <h1 className="text-2xl font-bold tracking-tight text-white mt-5 leading-snug">
                Every device, branch, and repair in one place.
              </h1>
              <p className="text-sm text-blue-100/90 mt-2.5 leading-relaxed">
                Connecting branch staff with Head Office IT for faster
                inspections, tracking, and resolution.
              </p>
            </div>

            {/* Glassmorphic capability cards */}
            <div className="relative my-8 space-y-2.5">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="group flex items-center gap-3.5 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/15 transition-all duration-200"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.iconBg}`}
                    >
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-blue-100/80 truncate">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative flex items-center gap-2 text-[11px] text-blue-100/90 pt-4 border-t border-white/15">
              <ShieldCheck size={14} className="text-emerald-300 shrink-0" />
              <span>Admin · IT Staff · Branch User</span>
            </div>
          </div>

          {/* Right clean sign-in form */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-sm w-full mx-auto">
              <div className="mb-7">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full mb-3">
                  Portal Sign In
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Welcome back
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Sign in with your company credentials.
                </p>
              </div>

              {error && (
                <div className="mb-5 bg-red-50/90 border border-red-200 text-red-700 text-xs px-3.5 py-3 rounded-xl flex items-center gap-2.5">
                  <AlertCircle size={16} className="text-red-500 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative group">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                      <Mail size={16} />
                    </span>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@etfb.lk"
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm
                                 text-slate-900 placeholder-slate-400 bg-slate-50/70
                                 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                                 focus:bg-white transition"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="password"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotNote((prev) => !prev)}
                      className="text-xs font-medium text-blue-600 hover:text-indigo-600 transition"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <div className="relative group">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                      <Lock size={16} />
                    </span>
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 border border-slate-200 rounded-xl text-sm
                                 text-slate-900 placeholder-slate-400 bg-slate-50/70
                                 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                                 focus:bg-white transition"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400
                                 hover:text-blue-600 p-1 rounded-lg transition"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {showForgotNote && (
                  <div className="bg-blue-50/80 border border-blue-200/80 text-blue-800 text-xs px-3.5 py-2.5 rounded-xl leading-relaxed">
                    Please contact your Head Office System Administrator to reset
                    your password.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700
                             disabled:from-blue-400 disabled:to-indigo-400
                             text-white font-semibold py-2.5 px-4 rounded-xl text-sm
                             flex items-center justify-center gap-2
                             transition-all duration-200 shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-indigo-600/25
                             disabled:cursor-not-allowed cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto text-center py-2">
        <p className="text-xs text-slate-500">
          © 2026 Centralized IT Asset Management System
        </p>
      </footer>
    </div>
  );
}

export default Login;
