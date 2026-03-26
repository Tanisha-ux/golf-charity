import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Heart, AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import  {useAuth} from "../context/AuthContext";

interface FormErrors {
  email?: string;
  password?: string;
  form?: string;
}

function validate(email: string, password: string): FormErrors {
  const errors: FormErrors = {};
  if (!email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Please enter a valid email address.";
  if (!password) errors.password = "Password is required.";
  else if (password.length < 6) errors.password = "Password must be at least 6 characters.";
  return errors;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const from: string = (location.state as { from?: string })?.from ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);

  const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    const errs = validate(email, password);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsLoading(true);
    try {
      // ✅ Call AuthContext login
      await login({ email, password });
      // ✅ Redirect after successful login
      navigate(from, { replace: true });
      
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (type: "user" | "admin") => {
    setEmail(type === "admin" ? "admin@givewell.com" : "demo@givewell.com");
    setPassword("password");
    setErrors({});
    setTouched({});
  };

  const fieldError = (field: keyof FormErrors) => touched[field] ? errors[field] : undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-sky-600 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-sky-500/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />
        <Link to="/" className="relative z-10 flex items-center gap-2 text-white font-bold text-xl">
          <Heart className="w-5 h-5 fill-white" /> GiveWell
        </Link>
        <div className="relative z-10">
          <blockquote className="text-white/90 text-2xl font-light leading-relaxed mb-6">
            "Your love of golf can change lives — one subscription at a time."
          </blockquote>
          <div className="flex flex-wrap gap-2 mt-8">
            {["$2.4M raised", "18K members", "42 charities"].map((stat) => (
              <span key={stat} className="bg-white/15 text-white/90 text-xs font-medium px-3 py-1.5 rounded-full">
                {stat}
              </span>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-sky-300 text-sm">© {new Date().getFullYear()} GiveWell. All rights reserved.</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-sky-600 font-bold text-xl">
              <Heart className="w-5 h-5 fill-sky-600" /> GiveWell
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Welcome back</h1>
            <p className="text-gray-500 mt-2">
              Don't have an account?{" "}
              <Link to="/signup" className="text-sky-600 font-medium hover:underline">
                Sign up free
              </Link>
            </p>
            {from !== "/dashboard" && (
              <div className="mt-3 flex items-center gap-2 bg-amber-50 border border-amber-100 text-amber-700 rounded-xl px-3 py-2.5 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
                Please log in to access that page.
              </div>
            )}
          </div>

          {/* Demo shortcuts */}
          <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 mb-6">
            <p className="text-xs font-semibold text-sky-700 mb-2.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Demo credentials
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => fillDemo("user")} className="flex-1 text-xs font-semibold bg-white border border-sky-200 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 px-3 py-2 rounded-lg transition-colors">
                User login
              </button>
              <button type="button" onClick={() => fillDemo("admin")} className="flex-1 text-xs font-semibold bg-white border border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 px-3 py-2 rounded-lg transition-colors">
                Admin login
              </button>
            </div>
            <p className="text-xs text-sky-400 mt-2">Password for both: <span className="font-mono bg-white px-1.5 py-0.5 rounded text-sky-600">password</span></p>
          </div>

          {/* Form error */}
          {errors.form && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errors.form}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => touch("email")}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition"
              />
              {fieldError("email") && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {fieldError("email")}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <button type="button" className="text-xs text-sky-600 hover:underline">Forgot password?</button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => touch("password")}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 transition pr-12"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors" tabIndex={-1}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldError("password") && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {fieldError("password")}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-sky-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-sky-700 transition-all duration-200 shadow-md shadow-sky-100 hover:shadow-lg hover:shadow-sky-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Logging in…</> : "Log in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}