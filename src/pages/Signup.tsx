



import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Heart, AlertCircle, Loader2, Check } from "lucide-react";
import {useAuth}  from "../context/AuthContext";
import { MOCK_CHARITIES } from "../services/charityService";

interface FormValues {
  name: string;
  email: string;
  password: string;
  charityId: string;
  contributionPercent: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  charityId?: string;
  contributionPercent?: string;
  form?: string;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Full name is required.";
  } else if (values.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(values.password)) {
    errors.password = "Password must contain at least one uppercase letter.";
  } else if (!/[0-9]/.test(values.password)) {
    errors.password = "Password must contain at least one number.";
  }

  if (!values.charityId) {
    errors.charityId = "Please select a charity to support.";
  }

  const pct = Number(values.contributionPercent);
  if (!values.contributionPercent) {
    errors.contributionPercent = "Contribution percentage is required.";
  } else if (isNaN(pct) || pct < 10 || pct > 100) {
    errors.contributionPercent = "Contribution must be between 10% and 100%.";
  }

  return errors;
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const colors = ["bg-red-400", "bg-amber-400", "bg-emerald-400"];
  const labels = ["Weak", "Fair", "Strong"];

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : "bg-gray-200"}`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {checks.map((c) => (
            <span key={c.label} className={`text-xs flex items-center gap-1 ${c.ok ? "text-emerald-600" : "text-gray-400"}`}>
              <Check className={`w-3 h-3 ${c.ok ? "text-emerald-500" : "text-gray-300"}`} />
              {c.label}
            </span>
          ))}
        </div>
        {score > 0 && (
          <span className={`text-xs font-semibold ${score === 3 ? "text-emerald-600" : score === 2 ? "text-amber-500" : "text-red-500"}`}>
            {labels[score - 1]}
          </span>
        )}
      </div>
    </div>
  );
}

const STEPS = ["Account", "Your impact"];

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [step, setStep] = useState(0);

  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    password: "",
    charityId: "",
    contributionPercent: "20",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);

  const set = (field: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    if (touched[field]) setErrors((prev) => ({ ...prev, [field]: validate(next)[field] }));
  };

  const touch = (field: string) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validate(values)[field as keyof FormErrors] }));
  };

  const fieldError = (field: keyof FormErrors) => (touched[field] ? errors[field] : undefined);

  const step1Fields: (keyof FormValues)[] = ["name", "email", "password"];
  const step2Fields: (keyof FormValues)[] = ["charityId", "contributionPercent"];

  const nextStep = () => {
    const touchedAll: Record<string, boolean> = {};
    step1Fields.forEach((f) => (touchedAll[f] = true));
    setTouched((t) => ({ ...t, ...touchedAll }));
    const errs = validate(values);
    const stepErrs: FormErrors = {};
    step1Fields.forEach((f) => { if (errs[f]) stepErrs[f] = errs[f]; });
    setErrors(stepErrs);
    if (Object.keys(stepErrs).length === 0) setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const touchedAll: Record<string, boolean> = {};
    step2Fields.forEach((f) => (touchedAll[f] = true));
    setTouched((t) => ({ ...t, ...touchedAll }));
    const errs = validate(values);
    const stepErrs: FormErrors = {};
    step2Fields.forEach((f) => { if (errs[f]) stepErrs[f] = errs[f]; });
    setErrors(stepErrs);
    if (Object.keys(stepErrs).length > 0) return;

    setIsLoading(true);
    try {
      await signup({
        name: values.name,
        email: values.email,
        password: values.password,
        charityId: values.charityId,
        contributionPercent: Number(values.contributionPercent),
      });
      navigate("/dashboard");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setIsLoading(false);
    }
  };

  const pct = Number(values.contributionPercent) || 0;
  const selectedCharity = MOCK_CHARITIES.find((c) => c.id === values.charityId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-sky-600 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-sky-500/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />

        <Link to="/" className="relative z-10 flex items-center gap-2 text-white font-bold text-xl">
          <Heart className="w-5 h-5 fill-white" />
          GiveWell
        </Link>

        <div className="relative z-10 space-y-6">
          <h2 className="text-white text-2xl font-bold leading-snug">
            Join 18,000+ golfers making a difference every month.
          </h2>
          {[
            { icon: "🌿", text: "100% of your chosen % goes directly to charity" },
            { icon: "📊", text: "Monthly impact reports so you see every dollar at work" },
            { icon: "🔒", text: "Cancel anytime — no hidden fees, no strings attached" },
          ].map((item) => (
            <div key={item.text} className="flex items-start gap-3">
              <span className="text-xl">{item.icon}</span>
              <p className="text-sky-200 text-sm leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>

        <p className="relative z-10 text-sky-300 text-sm">
          © {new Date().getFullYear()} GiveWell. All rights reserved.
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-sky-600 font-bold text-xl">
              <Heart className="w-5 h-5 fill-sky-600" />
              GiveWell
            </Link>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-3 mb-8">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    i < step ? "bg-emerald-500 text-white" : i === step ? "bg-sky-600 text-white" : "bg-gray-100 text-gray-400"
                  }`}>
                    {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
                  </div>
                  <span className={`text-sm font-medium ${i === step ? "text-gray-900" : "text-gray-400"}`}>{label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px w-12 ${i < step ? "bg-emerald-300" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {step === 0 ? "Create your account" : "Choose your impact"}
            </h1>
            <p className="text-gray-500 mt-2 text-sm">
              {step === 0 ? (
                <>Already have an account?{" "}<Link to="/login" className="text-sky-600 font-medium hover:underline">Log in</Link></>
              ) : (
                "Select a charity and decide how much of your subscription goes to them."
              )}
            </p>
          </div>

          {errors.form && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errors.form}</span>
            </div>
          )}

          {/* ── STEP 1 ── */}
          {step === 0 && (
            <form onSubmit={(e) => { e.preventDefault(); nextStep(); }} noValidate className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
                <input
                  type="text"
                  value={values.name}
                  onChange={set("name")}
                  onBlur={() => touch("name")}
                  placeholder="Jane Doe"
                  className={`w-full px-4 py-3 rounded-xl border text-sm placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                    fieldError("name") ? "border-red-300 focus:ring-red-200 bg-red-50" : "border-gray-200 focus:ring-sky-200 focus:border-sky-400"
                  }`}
                />
                {fieldError("name") && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{fieldError("name")}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                <input
                  type="email"
                  value={values.email}
                  onChange={set("email")}
                  onBlur={() => touch("email")}
                  placeholder="you@example.com"
                  className={`w-full px-4 py-3 rounded-xl border text-sm placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                    fieldError("email") ? "border-red-300 focus:ring-red-200 bg-red-50" : "border-gray-200 focus:ring-sky-200 focus:border-sky-400"
                  }`}
                />
                {fieldError("email") && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{fieldError("email")}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={values.password}
                    onChange={set("password")}
                    onBlur={() => touch("password")}
                    placeholder="Min. 8 characters"
                    className={`w-full px-4 py-3 rounded-xl border text-sm placeholder-gray-400 focus:outline-none focus:ring-2 transition pr-12 ${
                      fieldError("password") ? "border-red-300 focus:ring-red-200 bg-red-50" : "border-gray-200 focus:ring-sky-200 focus:border-sky-400"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrength password={values.password} />
                {fieldError("password") && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{fieldError("password")}</p>}
              </div>

              <button
                type="submit"
                className="w-full bg-sky-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-sky-700 transition-all duration-200 shadow-md shadow-sky-100 hover:shadow-lg hover:shadow-sky-200"
              >
                Continue
              </button>

              <p className="text-xs text-center text-gray-400">
                By signing up you agree to our{" "}
                <a href="#" className="text-sky-600 hover:underline">Terms</a> and{" "}
                <a href="#" className="text-sky-600 hover:underline">Privacy Policy</a>.
              </p>
            </form>
          )}

          {/* ── STEP 2 ── */}
          {step === 1 && (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Select charity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Choose a charity</label>
                <select
                  value={values.charityId}
                  onChange={set("charityId")}
                  onBlur={() => touch("charityId")}
                  className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition appearance-none bg-white ${
                    fieldError("charityId") ? "border-red-300 focus:ring-red-200 bg-red-50 text-red-900" : "border-gray-200 focus:ring-sky-200 focus:border-sky-400 text-gray-700"
                  }`}
                >
                  <option value="">Select a charity...</option>
                  {MOCK_CHARITIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {fieldError("charityId") && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{fieldError("charityId")}</p>}
              </div>

              {/* Charity card preview */}
              {selectedCharity && (
                <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 text-sm">
                  <p className="font-semibold text-sky-800 mb-1">{selectedCharity.name}</p>
                  <p className="text-sky-600/80 text-xs leading-relaxed">{selectedCharity.description}</p>
                </div>
              )}

              {/* Contribution % */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Charity contribution{" "}
                  <span className="text-gray-400 font-normal">(minimum 10%)</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={values.contributionPercent}
                    onChange={set("contributionPercent")}
                    onBlur={() => touch("contributionPercent")}
                    min={10}
                    max={100}
                    step={5}
                    placeholder="20"
                    className={`w-full px-4 py-3 rounded-xl border text-sm placeholder-gray-400 focus:outline-none focus:ring-2 transition pr-10 ${
                      fieldError("contributionPercent") ? "border-red-300 focus:ring-red-200 bg-red-50" : "border-gray-200 focus:ring-sky-200 focus:border-sky-400"
                    }`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">%</span>
                </div>

                {/* Slider */}
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={Math.min(Math.max(pct || 10, 10), 100)}
                  onChange={(e) => {
                    const next = { ...values, contributionPercent: e.target.value };
                    setValues(next);
                    if (touched.contributionPercent) setErrors((prev) => ({ ...prev, contributionPercent: validate(next).contributionPercent }));
                  }}
                  className="w-full mt-2 accent-sky-600"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                  <span>10% (min)</span>
                  <span>100%</span>
                </div>

                {fieldError("contributionPercent") && (
                  <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{fieldError("contributionPercent")}</p>
                )}

                {pct >= 10 && (
                  <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 text-sm text-emerald-700">
                    <span className="font-semibold">{pct}%</span> of your subscription goes directly to charity.{" "}
                    {pct >= 50 && "That's incredibly generous! 🎉"}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="flex-1 border border-gray-200 text-gray-600 py-3.5 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-2 flex-1 bg-sky-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-sky-700 transition-all duration-200 shadow-md shadow-sky-100 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</>
                  ) : (
                    "Create account"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
