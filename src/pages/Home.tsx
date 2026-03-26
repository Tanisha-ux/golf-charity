import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Heart, ChevronDown, Star, Quote } from "lucide-react";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

const charities = [
  {
    name: "Clean Water Initiative",
    description: "Bringing safe drinking water to communities across sub-Saharan Africa.",
    raised: "$142,000",
    goal: "$200,000",
    pct: 71,
    emoji: "💧",
    color: "from-blue-50 to-cyan-50",
    accent: "bg-blue-500",
  },
  {
    name: "Education for All",
    description: "Building classrooms and training teachers in underserved rural regions.",
    raised: "$98,000",
    goal: "$150,000",
    pct: 65,
    emoji: "📚",
    color: "from-blue-50 to-blue-50",
    accent: "bg-blue-500",
  },
  {
    name: "Hunger Relief Network",
    description: "Distributing meals to families facing food insecurity every single day.",
    raised: "$63,500",
    goal: "$100,000",
    pct: 64,
    emoji: "🌾",
    color: "from-amber-50 to-orange-50",
    accent: "bg-amber-500",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose Your Plan",
    description:
      "Pick a monthly giving tier that fits your budget. Every level unlocks exclusive golf content and member perks.",
    icon: "🎯",
  },
  {
    number: "02",
    title: "We Direct Your Impact",
    description:
      "A portion of every subscription goes directly to vetted, high-impact charities — transparently tracked in real time.",
    icon: "📊",
  },
  {
    number: "03",
    title: "See the Difference",
    description:
      "Receive monthly impact reports showing exactly how your contributions are changing lives around the world.",
    icon: "✨",
  },
];

const testimonials = [
  {
    name: "Sarah Mitchell",
    role: "Subscriber since 2023",
    avatar: "SM",
    quote:
      "I've always wanted my hobby to mean something more. GiveWell made that possible — I get great golf content and know every dollar is doing real good.",
    stars: 5,
  },
  {
    name: "James O'Brien",
    role: "Subscriber since 2022",
    avatar: "JO",
    quote:
      "The impact reports are incredible. I can see exactly where my money goes. It's the most meaningful subscription I have.",
    stars: 5,
  },
  {
    name: "Priya Sharma",
    role: "Subscriber since 2024",
    avatar: "PS",
    quote:
      "Joining felt like a no-brainer. Golf is my passion, giving back is my value. This platform brings them together beautifully.",
    stars: 5,
  },
];

const plans = [
  { name: "Birdie", price: "$9", color: "bg-gray-50 border-gray-200", badge: null, features: ["Monthly impact report", "1 charity supported", "Member newsletter"] },
  { name: "Eagle", price: "$19", color: "bg-sky-600 border-sky-600", badge: "Most Popular", features: ["Monthly impact report", "3 charities supported", "Exclusive golf content", "Priority support"] },
  { name: "Ace", price: "$39", color: "bg-gray-50 border-gray-200", badge: null, features: ["Monthly impact report", "6 charities supported", "Exclusive golf content", "1:1 impact call", "Community access"] },
];

export default function Home() {
  const howRef = useInView();
  const charitiesRef = useInView();
  const testimonialsRef = useInView();
  const ctaRef = useInView();
  const plansRef = useInView();

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-100 via-white to-white">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-sky-200/30 blur-3xl animate-pulse" />
          <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-blue-200/30 blur-3xl animate-pulse [animation-delay:1s]" />
        </div>

        <div
          className="animate-[fadeInUp_0.8s_ease_both]"
          style={{ animationFillMode: "both" }}
        >
          <span className="inline-flex items-center gap-1.5 bg-sky-100 text-sky-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 tracking-wide uppercase">
            <Heart className="w-3 h-3 fill-sky-500" /> Golf that gives back
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-[1.08] mb-6 max-w-4xl mx-auto">
            Play more.{" "}
            <span className="relative inline-block">
              <span className="relative z-10 text-sky-600">Give more.</span>
              <span className="absolute bottom-1 left-0 right-0 h-3 bg-sky-100 -z-0 rounded" />
            </span>
            <br />
            Change everything.
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            A golf subscription that channels your passion into powerful, verified charity impact.
            Every month. Every round. Every life changed.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-sky-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-sky-700 transition-all duration-200 shadow-lg shadow-sky-200 hover:shadow-xl hover:shadow-sky-200 hover:-translate-y-0.5"
            >
              Subscribe Now <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#how"
              className="inline-flex items-center gap-2 text-gray-600 px-8 py-4 rounded-2xl font-semibold text-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              See how it works <ChevronDown className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-10 max-w-sm mx-auto animate-[fadeIn_1.2s_ease_both]">
          {[["$2.4M", "Raised"], ["18K+", "Members"], ["42", "Charities"]].map(([val, label]) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-extrabold text-gray-900">{val}</p>
              <p className="text-xs text-gray-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        <a href="#how" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-300 animate-bounce">
          <ChevronDown className="w-6 h-6" />
        </a>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="py-24 px-4 bg-white">
        <div ref={howRef.ref} className={`max-w-5xl mx-auto transition-all duration-700 ${howRef.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="text-center mb-16">
            <span className="text-xs font-bold tracking-widest uppercase text-sky-500 mb-3 block">Simple by design</span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              We've made charitable giving as effortless as booking a tee time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-px bg-gradient-to-r from-sky-200 via-sky-400 to-sky-200" />
            {steps.map((step, i) => (
              <div
                key={step.number}
                className="relative bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center mx-auto mb-5 text-3xl">
                  {step.emoji}
                </div>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-sky-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {step.number}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHARITIES ── */}
      <section className="py-24 px-4 bg-gray-50">
        <div ref={charitiesRef.ref} className={`max-w-6xl mx-auto transition-all duration-700 ${charitiesRef.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="text-center mb-16">
            <span className="text-xs font-bold tracking-widest uppercase text-sky-500 mb-3 block">Your impact</span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured charities</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Every organization is vetted for transparency, accountability, and measurable real-world impact.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {charities.map((c, i) => (
              <div
                key={c.name}
                className={`bg-gradient-to-br ${c.color} rounded-3xl p-7 border border-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="text-4xl mb-4">{c.emoji}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{c.name}</h3>
                <p className="text-sm text-gray-500 mb-5 leading-relaxed">{c.description}</p>

                <div className="w-full bg-white/70 rounded-full h-1.5 mb-2">
                  <div
                    className={`${c.accent} h-1.5 rounded-full transition-all duration-1000`}
                    style={{ width: charitiesRef.inView ? `${c.pct}%` : "0%" }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span className="font-semibold text-gray-700">{c.raised} raised</span>
                  <span>of {c.goal}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/charities"
              className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:text-sky-700 transition-colors"
            >
              View all 42 charities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── PLANS ── */}
      <section className="py-24 px-4 bg-white">
        <div ref={plansRef.ref} className={`max-w-5xl mx-auto transition-all duration-700 ${plansRef.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="text-center mb-16">
            <span className="text-xs font-bold tracking-widest uppercase text-sky-500 mb-3 block">Flexible giving</span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Choose your impact level</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Start small or go big. You can change your plan anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {plans.map((plan, i) => {
              const isHighlighted = plan.name === "Eagle";
              return (
                <div
                  key={plan.name}
                  className={`relative rounded-3xl border-2 p-8 ${plan.color} ${isHighlighted ? "text-white shadow-2xl shadow-sky-200 scale-105" : "shadow-sm"} transition-all duration-300`}
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  {plan.badge && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white text-sky-600 text-xs font-bold px-4 py-1 rounded-full shadow">
                      {plan.badge}
                    </span>
                  )}
                  <h3 className={`text-lg font-bold mb-1 ${isHighlighted ? "text-white" : "text-gray-900"}`}>{plan.name}</h3>
                  <div className="flex items-end gap-1 mb-6">
                    <span className={`text-4xl font-extrabold ${isHighlighted ? "text-white" : "text-gray-900"}`}>{plan.price}</span>
                    <span className={`text-sm mb-1 ${isHighlighted ? "text-sky-200" : "text-gray-400"}`}>/month</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <Check className={`w-4 h-4 flex-shrink-0 ${isHighlighted ? "text-sky-200" : "text-sky-500"}`} />
                        <span className={isHighlighted ? "text-sky-100" : "text-gray-600"}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/signup"
                    className={`block text-center py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
                      isHighlighted
                        ? "bg-white text-sky-600 hover:bg-sky-50"
                        : "bg-sky-600 text-white hover:bg-sky-700"
                    }`}
                  >
                    Get started
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 px-4 bg-gray-50">
        <div ref={testimonialsRef.ref} className={`max-w-6xl mx-auto transition-all duration-700 ${testimonialsRef.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="text-center mb-16">
            <span className="text-xs font-bold tracking-widest uppercase text-sky-500 mb-3 block">Community</span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Members making a difference</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              Real people. Real impact. Real stories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div
                key={t.name}
                className="bg-white rounded-3xl p-7 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300 relative"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <Quote className="w-8 h-8 text-sky-100 mb-4" />
                <div className="flex mb-3">
                  {Array.from({ length: t.stars }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 font-bold text-sm flex items-center justify-center flex-shrink-0">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-28 px-4 relative overflow-hidden bg-sky-600">
        <div className="absolute inset-0 -z-0">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-sky-500/40 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />
        </div>

        <div
          ref={ctaRef.ref}
          className={`relative z-10 max-w-3xl mx-auto text-center transition-all duration-700 ${ctaRef.inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <Heart className="w-12 h-12 text-white/30 mx-auto mb-6 fill-white/20" />
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-5 leading-tight">
            Your next round<br />can change a life.
          </h2>
          <p className="text-sky-200 text-lg mb-10 max-w-xl mx-auto">
            Join 18,000+ members who've turned their love of golf into millions of dollars of verified charitable impact.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-white text-sky-600 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-sky-50 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              Subscribe Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/charities"
              className="inline-flex items-center gap-2 border border-white/30 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-white/10 transition-colors"
            >
              View charities
            </Link>
          </div>
          <p className="mt-6 text-sky-300 text-sm">Cancel anytime. No hidden fees. 100% transparent.</p>
        </div>
      </section>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
