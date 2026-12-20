import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
ArrowRight,
BadgeCheck,
BookOpen,
Calculator,
Check,
Copy,
CreditCard,
Crown,
Download,
Facebook,
Gift,
GraduationCap,
Home,
Instagram,
Landmark,
ListChecks,
Lock,
Mail,
MessageCircle,
Minus,
Music2,
PiggyBank,
Receipt,
Scale,
Share2,
ShieldCheck,
Target,
Trash2,
TrendingUp,
Trophy,
Users,
Wallet,
Wrench,
Youtube,
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import {
FAQS,
INTEREST_LABELS,
LESSONS,
PORTFOLIOS,
REFERRAL_POINTS_PER_SIGNUP,
REFERRAL_TIERS,
SAMPLE_WATCHLIST,
SOCIALS,
SOLUTIONS,
type Lesson,
type Page,
} from "./data";
import {
CompoundCalculator,
DebtCalculator,
EmergencyCalculator,
RetirementCalculator,
compoundSeries,
fmtMoney,
} from "./calculators";

// Owner access (standalone deployment): the owner key lives only in this
// browser tab's sessionStorage and is sent with owner-only actions; the
// server compares it against the OWNER_ADMIN_KEY environment variable.
const OWNER_KEY_STORAGE = "drf-owner-key";
function storedOwnerKey(): string {
  try {
    return sessionStorage.getItem(OWNER_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

type CalcTab = "compound" | "retirement" | "debt" | "emergency";
type Interest = "trading" | "investing" | "debt-help" | "retirement" | "tax";

const NAV: { page: Page; label: string; short: string; icon: ReactNode }[] = [
  { page: "home", label: "Home", short: "Home", icon: <Home size={18} /> },
  { page: "invest", label: "Invest", short: "Invest", icon: <TrendingUp size={18} /> },
  { page: "solutions", label: "Solutions", short: "Fix", icon: <ListChecks size={18} /> },
  { page: "calculators", label: "Calculators", short: "Calc", icon: <Calculator size={18} /> },
  { page: "learn", label: "Learn", short: "Learn", icon: <GraduationCap size={18} /> },
  { page: "referrals", label: "Referrals", short: "Refer", icon: <Gift size={18} /> },
  { page: "waitlist", label: "Waitlist", short: "Join", icon: <BadgeCheck size={18} /> },
];

export function App() {
  const [page, setPage] = useState<Page>("home");
  const [calcTab, setCalcTab] = useState<CalcTab>("compound");
  const [lessonId, setLessonId] = useState<string | null>(null);
  const status = useQuery({
    queryKey: ["site-status"],
    queryFn: () => api.getSiteStatus({ ownerKey: storedOwnerKey() || undefined }),
  });
  const isOwner = status.data?.isOwner === true;

  const go = (p: Page) => {
    setPage(p);
    if (p !== "learn") setLessonId(null);
    window.scrollTo({ top: 0 });
  };
  const goCalc = (tab: CalcTab) => {
    setCalcTab(tab);
    go("calculators");
  };
  const openLesson = (id: string) => {
    setLessonId(id);
    setPage("learn");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 bg-[#07182e] text-white shadow-md">
        <div className="pt-safe">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => go("home")}
              aria-label="Dollar Rules Finance home"
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#c6a15b] font-display text-xl font-semibold text-[#07182e]">
                $
              </span>
              <span className="leading-tight">
                <span className="block text-base font-extrabold tracking-tight">
                  Dollar Rules
                </span>
                <span className="block text-xs font-semibold tracking-[0.22em] text-[#c6a15b] uppercase">
                  Finance
                </span>
              </span>
            </button>
            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
              {NAV.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => go(item.page)}
                  aria-current={page === item.page ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    page === item.page
                      ? "bg-white/12 text-white"
                      : "text-white/70 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {isOwner && (
                <button
                  type="button"
                  onClick={() => go("admin")}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                    page === "admin" ? "bg-[#c6a15b] text-[#07182e]" : "text-[#c6a15b] hover:bg-white/8"
                  }`}
                >
                  Owner
                </button>
              )}
            </nav>
            <button
              type="button"
              onClick={() => go("waitlist")}
              className="rounded-lg bg-[#c6a15b] px-4 py-2 text-sm font-bold text-[#07182e] transition-colors hover:bg-[#d4b273] md:hidden"
            >
              Join waitlist
            </button>
          </div>
        </div>
      </header>

      <main className="pb-24 md:pb-0">
        {page === "home" && <HomePage go={go} goCalc={goCalc} openLesson={openLesson} />}
        {page === "invest" && <InvestPage go={go} />}
        {page === "solutions" && <SolutionsPage go={go} />}
        {page === "calculators" && (
          <CalculatorsPage tab={calcTab} setTab={setCalcTab} go={go} />
        )}
        {page === "learn" && (
          <LearnPage lessonId={lessonId} openLesson={openLesson} go={go} back={() => setLessonId(null)} />
        )}
        {page === "referrals" && <ReferralsPage go={go} />}
        {page === "waitlist" && <WaitlistPage go={go} />}
        {page === "admin" && <AdminPage />}
      </main>

      <Footer go={go} isOwner={isOwner} />

      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07182e] text-white md:hidden"
      >
        <div className="pb-safe">
          <div className="grid grid-cols-7">
            {NAV.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => go(item.page)}
                aria-label={item.label}
                aria-current={page === item.page ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-0.5 py-2 text-[11px] font-semibold ${
                  page === item.page ? "text-[#c6a15b]" : "text-white/65"
                }`}
              >
                {item.icon}
                {item.short}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}

/* ---------------------------------- shared --------------------------------- */

function SectionTitle({
  title,
  sub,
  dark,
}: {
  title: ReactNode;
  sub?: string;
  dark?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <h2
        className={`font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl ${
          dark ? "text-white" : "text-[var(--text)]"
        }`}
      >
        {title}
      </h2>
      {sub && (
        <p className={`mt-3 text-base leading-relaxed ${dark ? "text-white/70" : "text-[var(--dim)]"}`}>
          {sub}
        </p>
      )}
    </div>
  );
}

function inviteText(code: string): string {
  return `I'm on the Dollar Rules Finance waitlist — plain-English money lessons, free calculators, and first access when investing opens through a licensed U.S. partner. Join free with my referral code ${code}: I earn reward points for inviting you, and you'll get your own code to earn free Premium months and early access by inviting your friends. No investment needed to join.`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

function CopyButton({
  text,
  label,
  copiedLabel = "Copied!",
  className,
}: {
  text: string;
  label: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        }
      }}
      className={
        className ??
        "flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold text-[var(--text)] transition-colors hover:border-[var(--gold-bright)]"
      }
    >
      {copied ? <Check size={15} className="text-[var(--green)]" /> : <Copy size={15} />}
      {copied ? copiedLabel : label}
    </button>
  );
}

function WaitlistForm({ compact, go }: { compact?: boolean; go?: (p: Page) => void }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState<Interest>("investing");
  // A referral link (?ref=CODE) pre-fills who invited this visitor.
  const [referralCode, setReferralCode] = useState(() => {
    try {
      return (new URLSearchParams(window.location.search).get("ref") ?? "").toUpperCase();
    } catch {
      return "";
    }
  });
  const [error, setError] = useState("");
  const join = useMutation({
    mutationFn: () =>
      api.joinWaitlist({
        name: name.trim(),
        email: email.trim(),
        interest,
        referralCode: referralCode.trim() || undefined,
      }),
    onSuccess: (data) => {
      setError("");
      queryClient.invalidateQueries({ queryKey: ["waitlist"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      try {
        if (data.accessKey) {
          sessionStorage.setItem("drf_ref_email", email.trim().toLowerCase());
          sessionStorage.setItem("drf_ref_key", data.accessKey);
        }
      } catch {
        // Dashboard lookup still works by typing email + access key manually.
      }
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Something went wrong. Please try again."),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    join.mutate();
  };

  if (join.isSuccess) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-[var(--green)]/40 bg-[var(--surface)] p-5 text-left"
      >
        <p className="flex items-center gap-2 text-lg font-extrabold text-[var(--text)]">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--green)] text-white">
            <Check size={18} />
          </span>
          {join.data.status === "joined" ? "You're on the list" : "Already on the list"}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{join.data.message}</p>
        {join.data.referralCode && (
          <div className="mt-4 rounded-xl bg-[var(--surface-alt)] p-4">
            <p className="text-xs font-bold tracking-wide text-[var(--dim)] uppercase">
              Your referral code — share it to earn rewards
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-3">
              <span className="tnum text-2xl font-extrabold tracking-wide text-[var(--text)]">
                {join.data.referralCode}
              </span>
              <CopyButton text={join.data.referralCode} label="Copy code" />
              <CopyButton text={inviteText(join.data.referralCode)} label="Copy invite message" />
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
              Every friend who joins with your code earns you {REFERRAL_POINTS_PER_SIGNUP} points
              toward free Premium months at launch. Rewards are non-cash launch perks — not money
              or commissions. Terms apply.
            </p>
            {join.data.accessKey && (
              <div className="mt-4 rounded-xl border border-[var(--gold-bright)]/60 bg-[var(--surface)] p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--gold)] uppercase">
                  <Lock size={13} /> Your private access key — save it now
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-3">
                  <span className="tnum text-xl font-extrabold tracking-widest text-[var(--text)]">
                    {join.data.accessKey}
                  </span>
                  <CopyButton text={join.data.accessKey} label="Copy access key" />
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
                  This key, with your email, opens your referral dashboard. It's shown only once
                  and is different from your public referral code — never share it.
                </p>
              </div>
            )}
          </div>
        )}
        {go && (
          <button
            type="button"
            onClick={() => go("referrals")}
            className="mt-4 flex items-center gap-1.5 text-sm font-extrabold text-[var(--gold)] hover:underline"
          >
            Open my referral dashboard <ArrowRight size={16} />
          </button>
        )}
      </div>
    );
  }

  const interests: { value: Interest; label: string }[] = [
    { value: "trading", label: "Share trading" },
    { value: "investing", label: "Investing" },
    { value: "debt-help", label: "Debt help" },
    { value: "retirement", label: "Retirement" },
    { value: "tax", label: "Tax help" },
  ];

  return (
    <form onSubmit={submit} className="text-left" noValidate>
      <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label htmlFor="wl-name" className="text-sm font-semibold text-[var(--text)]">
            Your name
          </label>
          <input
            name="name"
            id="wl-name"
            aria-label="Your name"
            autoComplete="name"
            placeholder="Jane Smith"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[var(--text)] outline-none placeholder:text-[var(--dim)]/70 focus:border-[var(--gold-bright)]"
          />
        </div>
        <div>
          <label htmlFor="wl-email" className="text-sm font-semibold text-[var(--text)]">
            Email address
          </label>
          <input
            name="email"
            id="wl-email"
            aria-label="Email address"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[var(--text)] outline-none placeholder:text-[var(--dim)]/70 focus:border-[var(--gold-bright)]"
          />
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor="wl-ref" className="text-sm font-semibold text-[var(--text)]">
          Referral code <span className="font-medium text-[var(--dim)]">(optional — if a friend invited you)</span>
        </label>
        <input
          name="referralCode"
          id="wl-ref"
          aria-label="Referral code (optional)"
          autoComplete="off"
          placeholder="e.g. JANE-8K2P"
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
          className="tnum mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 tracking-wide text-[var(--text)] uppercase outline-none placeholder:text-[var(--dim)]/70 focus:border-[var(--gold-bright)]"
        />
        {referralCode.trim() && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--green)]">
            <Gift size={14} /> Invited by a friend — they'll earn reward points when you join, and
            you'll get your own code to share.
          </p>
        )}
      </div>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-[var(--text)]">
          I'm most interested in
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {interests.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setInterest(opt.value)}
              aria-pressed={interest === opt.value}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                interest === opt.value
                  ? "border-[#07182e] bg-[#07182e] text-white dark:border-[#c6a15b] dark:bg-[#c6a15b] dark:text-[#07182e]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:text-[var(--text)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={join.isPending}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c6a15b] px-5 py-3 text-base font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273] disabled:opacity-60 sm:w-auto"
      >
        {join.isPending ? "Joining…" : "Join the waitlist"}
        <ArrowRight size={18} />
      </button>
      <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
        Free to join — no purchase or investment required, ever. One email when launch news is
        ready — no spam, no selling your data. Joining also gives you a referral code to earn
        non-cash launch rewards; see the Referrals page for terms.
      </p>
    </form>
  );
}

function FaqList() {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {FAQS.map((faq, i) => (
        <div key={faq.q}>
          <button
            type="button"
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
            className="flex w-full items-center justify-between gap-4 py-4 text-left"
          >
            <span className="text-base font-bold text-[var(--text)]">{faq.q}</span>
            <span
              aria-hidden="true"
              className={`text-xl font-light text-[var(--gold)] transition-transform ${open === i ? "rotate-45" : ""}`}
            >
              +
            </span>
          </button>
          {open === i && (
            <p className="max-w-3xl pb-5 text-sm leading-relaxed text-[var(--dim)]">{faq.a}</p>
          )}
        </div>
      ))}
    </div>
  );
}

/* ----------------------------------- home ---------------------------------- */

function HeroPanel() {
  const [monthly, setMonthly] = useState(50);
  const [years, setYears] = useState(30);
  const series = useMemo(() => compoundSeries(0, monthly, years, 7), [monthly, years]);
  const last = series[series.length - 1] ?? { balance: 0, contributed: 0 };
  const max = Math.max(1, last.balance);
  const points = series
    .map((p, i) => `${(i / Math.max(1, series.length - 1)) * 100},${36 - (p.balance / max) * 32}`)
    .join(" ");
  return (
    <div className="rounded-3xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur sm:p-6">
      <p className="text-sm font-bold tracking-wide text-[#c6a15b] uppercase">
        Try it: the $50 rule
      </p>
      <p className="mt-2 text-white/75">
        What could a small monthly habit become? Drag and see.
      </p>
      <svg viewBox="0 0 100 40" className="mt-4 h-28 w-full" aria-hidden="true" preserveAspectRatio="none">
        <polyline points={points} fill="none" stroke="#c6a15b" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <polygon points={`0,40 ${points} 100,40`} fill="#c6a15b" opacity="0.14" />
      </svg>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-white/55 uppercase">
            You'd put in
          </p>
          <p className="tnum text-2xl font-extrabold text-white">{fmtMoney(last.contributed)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide text-white/55 uppercase">
            Hypothetical value
          </p>
          <p className="tnum text-2xl font-extrabold text-[#3ecf8e]">{fmtMoney(last.balance)}</p>
        </div>
      </div>
      <div className="mt-5 space-y-4">
        <div>
          <div className="flex justify-between text-sm font-semibold text-white">
            <label htmlFor="hero-monthly">Per month</label>
            <span className="tnum">${monthly}</span>
          </div>
          <input
            id="hero-monthly"
            aria-label="Monthly amount"
            type="range"
            min={10}
            max={500}
            step={10}
            value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div>
          <div className="flex justify-between text-sm font-semibold text-white">
            <label htmlFor="hero-years">For how long</label>
            <span className="tnum">{years} years</span>
          </div>
          <input
            id="hero-years"
            aria-label="Years"
            type="range"
            min={5}
            max={45}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-white/50">
        Hypothetical illustration at a steady 7% annual return. Real markets move up and down;
        returns are never guaranteed and investing involves risk.
      </p>
    </div>
  );
}

function HomePage({
  go,
  goCalc,
  openLesson,
}: {
  go: (p: Page) => void;
  goCalc: (t: CalcTab) => void;
  openLesson: (id: string) => void;
}) {
  const services = [
    {
      icon: <TrendingUp size={22} />,
      title: "Invest, explained",
      text: "Stocks, ETFs, index funds, and fractional shares in plain English — plus the waitlist for share trading through a licensed U.S. partner.",
      page: "invest" as Page,
      cta: "Explore investing",
    },
    {
      icon: <ListChecks size={22} />,
      title: "Financial solutions",
      text: "Step-by-step checklists for budgeting, debt payoff, emergency funds, credit scores, retirement, and tax basics.",
      page: "solutions" as Page,
      cta: "See the checklists",
    },
    {
      icon: <BookOpen size={22} />,
      title: "Learn in minutes",
      text: "The Dollar Rules lessons behind our Shorts — the minimum payment trap, credit utilization, Roth IRAs, and more, in full.",
      page: "learn" as Page,
      cta: "Start learning",
    },
  ];
  const trust = [
    { icon: <ShieldCheck size={20} />, text: "Education first — trading only via a licensed U.S. broker partner" },
    { icon: <Scale size={20} />, text: "No guaranteed returns, ever. Risks stated plainly" },
    { icon: <BadgeCheck size={20} />, text: "Built for a U.S. audience, in plain English" },
    { icon: <Lock size={20} />, text: "Your waitlist email stays private — no spam" },
  ];
  const calcs: { tab: CalcTab; title: string; text: string; icon: ReactNode }[] = [
    { tab: "compound", title: "Compound growth", text: "See how monthly investing can grow over time.", icon: <TrendingUp size={20} /> },
    { tab: "retirement", title: "Retirement savings", text: "Project your nest egg at the age you choose.", icon: <Landmark size={20} /> },
    { tab: "debt", title: "Debt payoff", text: "Find your debt-free date and total interest cost.", icon: <CreditCard size={20} /> },
    { tab: "emergency", title: "Emergency fund", text: "Set your safety-net target and savings pace.", icon: <PiggyBank size={20} /> },
  ];

  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pt-16">
          <div>
            <p className="text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">
              From Dollar Rules USA
            </p>
            <h1 className="font-display mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
              Money rules that actually work,{" "}
              <em className="text-[#c6a15b]">for everyday Americans.</em>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
              Learn to invest, fix your finances step by step, and join the waitlist for share
              trading launching through a licensed U.S. partner. No hype. No guaranteed-return
              nonsense. Just clear rules and honest math.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => go("waitlist")}
                className="flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 text-base font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
              >
                Join the waitlist <ArrowRight size={18} />
              </button>
              <button
                type="button"
                onClick={() => go("calculators")}
                className="rounded-xl border border-white/30 px-6 py-3 text-base font-bold text-white transition-colors hover:bg-white/10"
              >
                Try the calculators
              </button>
            </div>
          </div>
          <HeroPanel />
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
            {trust.map((t) => (
              <p key={t.text} className="flex items-start gap-2.5 text-sm leading-snug text-white/75">
                <span className="mt-0.5 shrink-0 text-[#c6a15b]">{t.icon}</span>
                {t.text}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle
          title="Three ways we help your money"
          sub="Start where you are. Learn the rules, run your numbers, and be first in line when investing access opens."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {services.map((s) => (
            <article
              key={s.title}
              className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#07182e] text-[#c6a15b] dark:bg-[#c6a15b] dark:text-[#07182e]">
                {s.icon}
              </span>
              <h3 className="font-display mt-4 text-2xl font-semibold">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{s.text}</p>
              <button
                type="button"
                onClick={() => go(s.page)}
                className="mt-5 flex items-center gap-1.5 self-start text-sm font-extrabold text-[var(--gold)] hover:underline"
              >
                {s.cta} <ArrowRight size={16} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[var(--surface-alt)]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle title="How it works" />
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              {
                n: "1",
                title: "Learn the rules",
                text: "Short, honest lessons and checklists for debt, credit, saving, and investing — the same topics as our daily Shorts, in depth.",
              },
              {
                n: "2",
                title: "Run your numbers",
                text: "Free calculators show what your money could do over time, when you'll be debt-free, and how big your safety net should be.",
              },
              {
                n: "3",
                title: "Invest when it launches",
                text: "Share buy/sell access will open through a licensed U.S. broker-dealer partner. Waitlist members get first access and full pricing details.",
              },
            ].map((step) => (
              <li key={step.n} className="flex gap-4">
                <span className="font-display text-5xl leading-none font-semibold text-[var(--gold)]">
                  {step.n}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle
          title="Calculators that show their work"
          sub="Every result is hypothetical math you control — change the inputs and watch the outcome move."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {calcs.map((c) => (
            <button
              key={c.tab}
              type="button"
              onClick={() => goCalc(c.tab)}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left transition-colors hover:border-[var(--gold-bright)]"
            >
              <span className="text-[var(--gold)]">{c.icon}</span>
              <span className="mt-3 block text-base font-extrabold">{c.title}</span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--dim)]">{c.text}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <SectionTitle title="Start with these lessons" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {LESSONS.slice(0, 3).map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} onOpen={() => openLesson(lesson.id)} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go("learn")}
          className="mt-6 flex items-center gap-1.5 text-sm font-extrabold text-[var(--gold)] hover:underline"
        >
          See all lessons <ArrowRight size={16} />
        </button>
      </section>

      <RecommendedTools go={go} />
      <PremiumSection go={go} />
      <ReferralPromo go={go} />

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <SectionTitle title="Questions, answered straight" />
        <div className="mt-6">
          <FaqList />
        </div>
      </section>

      <section className="bg-[#07182e]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Be first when investing opens.
            </h2>
            <p className="mt-3 leading-relaxed text-white/70">
              Join the waitlist for share trading and investing access through our licensed U.S.
              partner, plus financial planning tools as they launch. Free, and we'll only email
              when there's real news.
            </p>
          </div>
          <div className="rounded-3xl bg-[var(--bg)] p-6">
            <WaitlistForm compact go={go} />
          </div>
        </div>
      </section>
    </>
  );
}

function LessonCard({ lesson, onOpen }: { lesson: Lesson; onOpen: () => void }) {
  return (
    <article className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <p className="flex items-center justify-between text-xs font-bold tracking-wide uppercase">
        <span className="text-[var(--gold)]">{lesson.tag}</span>
        <span className="text-[var(--dim)]">{lesson.minutes} min read</span>
      </p>
      <h3 className="font-display mt-3 text-2xl leading-snug font-semibold">{lesson.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{lesson.hook}</p>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Read lesson: ${lesson.title}`}
        className="mt-5 flex items-center gap-1.5 self-start text-sm font-extrabold text-[var(--gold)] hover:underline"
      >
        Read the lesson <ArrowRight size={16} />
      </button>
    </article>
  );
}

/* ---------------------------------- invest --------------------------------- */

function InvestPage({ go }: { go: (p: Page) => void }) {
  const concepts = [
    {
      title: "Stocks",
      text: "A stock is a small piece of ownership in a company. When the company grows and earns more, your piece can become more valuable; when it struggles, your piece can lose value. Single stocks carry single-company risk — one bad year can hurt.",
    },
    {
      title: "ETFs",
      text: "An exchange-traded fund bundles many investments into one share you can buy and sell like a stock. One ETF can hold hundreds of companies, spreading your risk instantly.",
    },
    {
      title: "Index funds",
      text: "Index funds track a market list, such as 500 large U.S. companies, instead of trying to pick winners. They're typically low-cost and are the backbone of many long-term portfolios.",
    },
    {
      title: "Fractional shares",
      text: "Fractional shares let you invest a dollar amount — say $25 — in a company whose full share costs far more. You own a slice, and it grows or falls by the same percentage.",
    },
  ];
  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-14">
          <p className="text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">Invest</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Investing, without the jargon.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Understand what you'd actually own before you put a dollar in. Share trading on Dollar
            Rules Finance launches later through a licensed U.S. broker-dealer partner — join the
            waitlist for first access.
          </p>
          <button
            type="button"
            onClick={() => go("waitlist")}
            className="mt-7 flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 text-base font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
          >
            Join the trading waitlist <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle title="The four building blocks" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {concepts.map((c) => (
            <article key={c.title} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h3 className="font-display text-2xl font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{c.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[var(--surface-alt)]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle
            title="Example portfolios by goal"
            sub="Hypothetical, educational examples of how investors mix assets — not recommendations for you, and not a promise of any return."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PORTFOLIOS.map((p) => (
              <article key={p.name} className="rounded-3xl bg-[var(--surface)] p-6">
                <h3 className="font-display text-2xl font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm font-semibold text-[var(--gold)]">{p.goal}</p>
                <div className="mt-5 space-y-3">
                  {p.mix.map((m, i) => (
                    <div key={m.label}>
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold">{m.label}</span>
                        <span className="tnum font-extrabold">{m.pct}%</span>
                      </div>
                      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${m.pct}%`,
                            background: ["#07182e", "#c6a15b", "#178a5b"][i] ?? "#5b6b82",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">{p.note}</p>
              </article>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-[var(--dim)]">
            All investing involves risk, including possible loss of principal. Diversification does
            not guarantee a profit or protect against loss. These examples ignore taxes, fees, and
            your personal situation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle
            title="Paper watchlist"
            sub="A practice list to learn how tickers and prices are presented. Prices below are sample numbers for education only — not live market data."
          />
          <span className="rounded-full bg-[#c6a15b] px-3 py-1 text-xs font-extrabold tracking-wide text-[#07182e] uppercase">
            Sample data
          </span>
        </div>
        <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs tracking-wide text-[var(--dim)] uppercase">
                <th className="px-5 py-3 font-bold">Symbol</th>
                <th className="hidden px-5 py-3 font-bold sm:table-cell">Name</th>
                <th className="px-5 py-3 text-right font-bold">Sample price</th>
                <th className="px-5 py-3 text-right font-bold">Sample day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {SAMPLE_WATCHLIST.map((row) => (
                <tr key={row.symbol}>
                  <td className="px-5 py-3.5 font-extrabold">{row.symbol}</td>
                  <td className="hidden px-5 py-3.5 text-[var(--dim)] sm:table-cell">{row.name}</td>
                  <td className="tnum px-5 py-3.5 text-right font-bold">
                    ${row.price.toFixed(2)}
                  </td>
                  <td
                    className={`tnum px-5 py-3.5 text-right font-bold ${
                      row.change >= 0 ? "text-[var(--green)]" : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {row.change >= 0 ? "+" : ""}
                    {row.change.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--dim)]">
          Sample prices are invented for illustration and do not reflect any real security's current
          or past price. Nothing here is a recommendation to buy or sell anything.
        </p>

        <div className="mt-10 rounded-3xl bg-[#07182e] p-7 text-white sm:p-9">
          <h2 className="font-display max-w-2xl text-3xl font-semibold tracking-tight">
            Real trading, done the licensed way.
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-white/70">
            In the U.S., only licensed broker-dealers may execute share trades for the public. When
            Dollar Rules Finance launches buy/sell access, it will be through a licensed U.S.
            partner who holds accounts and executes trades under SEC/FINRA rules. Until then, we
            teach — and the waitlist is how you get in first.
          </p>
          <button
            type="button"
            onClick={() => go("waitlist")}
            className="mt-6 flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 text-base font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
          >
            Join the waitlist <ArrowRight size={18} />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--gold-bright)]/50 bg-[var(--surface)] p-6">
          <p className="flex max-w-xl items-start gap-3">
            <Gift size={24} className="mt-0.5 shrink-0 text-[var(--gold)]" />
            <span>
              <span className="block text-lg font-extrabold">
                Invite friends, earn Premium rewards
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--dim)]">
                Waitlist members get a personal referral code. Each friend who joins earns you
                points toward free Premium months and early access — non-cash rewards, never
                commissions on investments. Terms apply.
              </span>
            </span>
          </p>
          <button
            type="button"
            onClick={() => go("referrals")}
            className="flex items-center gap-2 rounded-xl bg-[#07182e] px-5 py-2.5 font-extrabold text-white transition-colors hover:bg-[#0d2748] dark:bg-[#c6a15b] dark:text-[#07182e] dark:hover:bg-[#d4b273]"
          >
            See referral rewards <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}

/* -------------------------------- solutions -------------------------------- */

const SOLUTION_ICONS: Record<string, ReactNode> = {
  budgeting: <Wallet size={22} />,
  "debt-payoff": <CreditCard size={22} />,
  "emergency-fund": <PiggyBank size={22} />,
  "credit-score": <Target size={22} />,
  retirement: <Landmark size={22} />,
  "tax-basics": <Receipt size={22} />,
};

function SolutionsPage({ go }: { go: (p: Page) => void }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-14">
          <p className="text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">
            Financial Solutions
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            A plan for every money problem.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Six checklists that cover the foundations. Tick steps off as you go — progress you can
            see beats motivation you can't.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-4 md:grid-cols-2">
          {SOLUTIONS.map((sol) => {
            const done = sol.steps.filter((_, i) => checked[`${sol.id}-${i}`]).length;
            return (
              <article
                key={sol.id}
                className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#07182e] text-[#c6a15b] dark:bg-[#c6a15b] dark:text-[#07182e]">
                    {SOLUTION_ICONS[sol.id]}
                  </span>
                  <span className="tnum rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-extrabold text-[var(--dim)]">
                    {done}/{sol.steps.length} done
                  </span>
                </div>
                <h2 className="font-display mt-4 text-2xl font-semibold">{sol.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{sol.summary}</p>
                <ul className="mt-4 flex-1 space-y-1">
                  {sol.steps.map((step, i) => {
                    const key = `${sol.id}-${i}`;
                    const isChecked = checked[key] === true;
                    return (
                      <li key={key}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-[var(--surface-alt)]">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) =>
                              setChecked((prev) => ({ ...prev, [key]: e.target.checked }))
                            }
                            aria-label={`${sol.title} step ${i + 1}: ${step}`}
                            className="mt-0.5 h-5 w-5 shrink-0 accent-[#178a5b]"
                          />
                          <span
                            className={`text-sm leading-relaxed ${
                              isChecked ? "text-[var(--dim)] line-through" : "text-[var(--text)]"
                            }`}
                          >
                            {step}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => go(sol.cta.page)}
                  className="mt-5 flex items-center gap-1.5 self-start text-sm font-extrabold text-[var(--gold)] hover:underline"
                >
                  {sol.cta.label} <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
        <p className="mt-8 text-xs leading-relaxed text-[var(--dim)]">
          General education only — not personalized financial or tax advice. Account rules, limits,
          and tax law change; verify current details with the IRS or a qualified professional.
        </p>
      </section>
    </>
  );
}

/* -------------------------------- calculators ------------------------------ */

function CalculatorsPage({
  tab,
  setTab,
  go,
}: {
  tab: CalcTab;
  setTab: (t: CalcTab) => void;
  go: (p: Page) => void;
}) {
  const tabs: { id: CalcTab; label: string }[] = [
    { id: "compound", label: "Compound growth" },
    { id: "retirement", label: "Retirement" },
    { id: "debt", label: "Debt payoff" },
    { id: "emergency", label: "Emergency fund" },
  ];
  const headings: Record<CalcTab, { title: string; sub: string }> = {
    compound: {
      title: "Compound growth calculator",
      sub: "Small monthly amounts, given time, can grow into serious money. See how the pieces interact.",
    },
    retirement: {
      title: "Retirement savings calculator",
      sub: "Project your nest egg at retirement age and what it might support each month.",
    },
    debt: {
      title: "Debt payoff calculator",
      sub: "Find your debt-free date — and what the interest really costs you.",
    },
    emergency: {
      title: "Emergency fund calculator",
      sub: "How much cash cover you need, and how fast you can build it.",
    },
  };
  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-12">
          <p className="text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">Calculators</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Run your own numbers.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Honest math, no sign-up. Every projection is hypothetical — you set the assumptions.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Calculator type">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors ${
                tab === t.id
                  ? "bg-[#07182e] text-white dark:bg-[#c6a15b] dark:text-[#07182e]"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:text-[var(--text)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            {headings[tab].title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            {headings[tab].sub}
          </p>
          <div className="mt-7">
            {tab === "compound" && <CompoundCalculator />}
            {tab === "retirement" && <RetirementCalculator />}
            {tab === "debt" && <DebtCalculator />}
            {tab === "emergency" && <EmergencyCalculator />}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#07182e] p-7 text-white">
          <div>
            <h2 className="font-display text-2xl font-semibold">Like what the math says?</h2>
            <p className="mt-1 text-sm text-white/70">
              Join the waitlist to invest for real when access opens through our licensed partner.
            </p>
          </div>
          <button
            type="button"
            onClick={() => go("waitlist")}
            className="flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
          >
            Join the waitlist <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </>
  );
}

/* ----------------------------------- learn --------------------------------- */

function LearnPage({
  lessonId,
  openLesson,
  go,
  back,
}: {
  lessonId: string | null;
  openLesson: (id: string) => void;
  go: (p: Page) => void;
  back: () => void;
}) {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (lesson) {
    const others = LESSONS.filter((l) => l.id !== lesson.id).slice(0, 3);
    return (
      <article className="mx-auto max-w-3xl px-4 py-10">
        <button
          type="button"
          onClick={back}
          className="text-sm font-extrabold text-[var(--gold)] hover:underline"
        >
          ← All lessons
        </button>
        <p className="mt-6 flex items-center gap-3 text-xs font-bold tracking-wide uppercase">
          <span className="text-[var(--gold)]">{lesson.tag}</span>
          <span className="text-[var(--dim)]">{lesson.minutes} min read</span>
        </p>
        <h1 className="font-display mt-3 text-4xl leading-tight font-semibold tracking-tight text-balance">
          {lesson.title}
        </h1>
        <p className="font-display mt-4 text-xl leading-relaxed text-[var(--dim)] italic">
          {lesson.hook}
        </p>
        <div className="mt-8 space-y-5">
          {lesson.body.map((para, i) => (
            <p key={i} className="text-base leading-[1.85] text-[var(--text)]">
              {para}
            </p>
          ))}
        </div>
        <div className="mt-9 rounded-3xl bg-[#07182e] p-6 text-white">
          <p className="text-xs font-bold tracking-[0.18em] text-[#c6a15b] uppercase">
            The Dollar Rule
          </p>
          <p className="font-display mt-2 text-2xl leading-snug font-medium">{lesson.takeaway}</p>
          <button
            type="button"
            onClick={() => go(lesson.action.page)}
            className="mt-5 flex items-center gap-2 rounded-xl bg-[#c6a15b] px-5 py-2.5 font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
          >
            {lesson.action.label} <ArrowRight size={16} />
          </button>
        </div>
        <h2 className="font-display mt-12 text-3xl font-semibold">Keep learning</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {others.map((l) => (
            <LessonCard key={l.id} lesson={l} onOpen={() => openLesson(l.id)} />
          ))}
        </div>
        <p className="mt-8 text-xs leading-relaxed text-[var(--dim)]">
          Educational content only, not financial advice. Examples are hypothetical; investing
          involves risk, including possible loss of principal.
        </p>
      </article>
    );
  }
  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-14">
          <p className="text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">Learn</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            The Shorts, in full.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Every Dollar Rules lesson, expanded: the rule, the math behind it, and what to do next.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((l) => (
            <LessonCard key={l.id} lesson={l} onOpen={() => openLesson(l.id)} />
          ))}
        </div>
      </section>
    </>
  );
}

/* --------------------------------- waitlist -------------------------------- */

function WaitlistPage({ go }: { go: (p: Page) => void }) {
  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-14">
          <p className="text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">Waitlist</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            First in line, when it counts.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Share trading and investing access will launch through a licensed U.S. broker-dealer
            partner. Join now and you'll hear pricing, features, and your access date before the
            public does.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.1fr_1fr]">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold">Join the waitlist</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
            Tell us what you're waiting for, and we'll email you when it's ready.
          </p>
          <div className="mt-6">
            <WaitlistForm go={go} />
          </div>
        </div>
        <div>
          <h2 className="font-display text-3xl font-semibold">What happens next</h2>
          <ol className="mt-6 space-y-6">
            {[
              {
                title: "You join today",
                text: "Your name, email, and interest are saved. No account, no payment, no obligation.",
              },
              {
                title: "We build with a licensed partner",
                text: "Trading launches only when a licensed U.S. broker-dealer is in place to hold accounts and execute trades under SEC/FINRA rules.",
              },
              {
                title: "You get first access",
                text: "Waitlist members receive launch details and pricing by email before public opening.",
              },
              {
                title: "Invite friends, earn rewards",
                text: "You also get a personal referral code. Each friend who joins with it earns you points toward free Premium months, early access, and leaderboard badges.",
              },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="font-display text-4xl leading-none font-semibold text-[var(--gold)]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-extrabold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-3xl bg-[var(--surface-alt)] p-6">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--dim)]">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[var(--gold)]" />
              We will never ask for your bank login, card details, or money by email. If a message
              claiming to be us does, it's a scam — ignore it.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

/* ----------------------------------- admin --------------------------------- */

function AdminPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>("all");
  const [ownerKey, setOwnerKey] = useState<string>(() => storedOwnerKey());
  const [keyInput, setKeyInput] = useState("");
  const list = useQuery({
    queryKey: ["waitlist", ownerKey],
    queryFn: () => api.listWaitlist({ ownerKey: ownerKey || undefined }),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.removeWaitlistEntry({ id, ownerKey: ownerKey || undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["waitlist"] }),
    onError: () => {},
  });
  const [keyNotice, setKeyNotice] = useState("");
  const resetKey = useMutation({
    mutationFn: (entry: { id: number; name: string }) =>
      api.resetDashboardKey({ id: entry.id, ownerKey: ownerKey || undefined }).then((data) => ({ data, name: entry.name })),
    onSuccess: ({ data, name }) => {
      setKeyNotice(
        data.reset && data.accessKey
          ? `New private access key for ${name}: ${data.accessKey} (referral code ${data.referralCode ?? "—"}). Send it to them privately — it won't be shown again.`
          : "Couldn't reset that member's access key. Please try again.",
      );
    },
    onError: () => setKeyNotice("Couldn't reset that member's access key. Please try again."),
  });

  if (list.isPending) {
    return <p className="mx-auto max-w-6xl px-4 py-14 text-[var(--dim)]">Loading waitlist…</p>;
  }
  if (list.error) {
    return (
      <p role="alert" className="mx-auto max-w-6xl px-4 py-14 font-semibold text-red-600">
        Couldn't load the waitlist. Please try again.
      </p>
    );
  }
  if (!list.data.authorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Lock size={36} className="mx-auto text-[var(--gold)]" />
        <h1 className="font-display mt-4 text-3xl font-semibold">Owner view</h1>
        <p className="mt-2 text-[var(--dim)]">
          The waitlist list is visible only to the site owner. Enter your owner key
          (the OWNER_ADMIN_KEY you set in Vercel) to continue.
        </p>
        <form
          className="mt-6 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            const key = keyInput.trim();
            try {
              sessionStorage.setItem(OWNER_KEY_STORAGE, key);
            } catch {
              // sessionStorage unavailable; the key still works for this view.
            }
            setOwnerKey(key);
          }}
        >
          <label htmlFor="owner-key" className="text-sm font-semibold">
            Owner key
          </label>
          <input
            id="owner-key"
            name="ownerKey"
            type="password"
            autoComplete="current-password"
            placeholder="Your owner key"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[var(--text)] outline-none placeholder:text-[var(--dim)]/70 focus:border-[var(--gold-bright)]"
          />
          {ownerKey && (
            <p role="alert" className="mt-2 text-sm font-semibold text-red-600">
              That key didn't match. Check the OWNER_ADMIN_KEY value in Vercel and try again.
            </p>
          )}
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-[#07182e] px-5 py-2.5 font-extrabold text-white dark:bg-[#c6a15b] dark:text-[#07182e]"
          >
            Open owner view
          </button>
        </form>
      </div>
    );
  }

  const entries = list.data.entries;
  const shown = filter === "all" ? entries : entries.filter((e) => e.interest === filter);
  const interestIds = Object.keys(INTEREST_LABELS);
  const countFor = (id: string) => entries.filter((e) => e.interest === id).length;

  const exportCsv = () => {
    const rows = [
      ["Name", "Email", "Interest", "Joined", "Referral code", "Referred by", "Direct referrals", "Points"],
      ...shown.map((e) => [
        e.name,
        e.email,
        INTEREST_LABELS[e.interest] ?? e.interest,
        e.created_at,
        e.referral_code ?? "",
        e.referred_by_code ?? "",
        String(e.referral_count),
        String(e.points),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "dollar-rules-waitlist.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold tracking-[0.18em] text-[var(--gold)] uppercase">
            Owner view
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold tracking-tight">
            Waitlist signups
          </h1>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={shown.length === 0}
          className="flex items-center gap-2 rounded-xl bg-[#07182e] px-5 py-2.5 font-extrabold text-white transition-opacity disabled:opacity-40 dark:bg-[#c6a15b] dark:text-[#07182e]"
        >
          <Download size={17} /> Export CSV
        </button>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total signups", value: list.data.count },
          { label: "Joined via referral", value: list.data.totalAttributed },
          {
            label: "Top referrer (friends)",
            value: entries.reduce((max, e) => Math.max(max, e.referral_count), 0),
          },
          {
            label: "Members with referrals",
            value: entries.filter((e) => e.referral_count > 0).length,
          },
          ...interestIds.map((id) => ({
            label: INTEREST_LABELS[id] ?? id,
            value: countFor(id),
          })),
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-bold tracking-wide text-[var(--dim)] uppercase">{s.label}</p>
            <p className="tnum mt-1 text-3xl font-extrabold">{s.value}</p>
          </div>
        ))}
      </div>

      {keyNotice && (
        <p
          role="status"
          className="tnum mt-6 rounded-2xl border border-[var(--gold-bright)]/60 bg-[var(--surface)] p-4 text-sm font-semibold"
        >
          {keyNotice}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Filter by interest">
        {[
          { id: "all", label: "All interests" },
          ...interestIds.map((id) => ({ id, label: INTEREST_LABELS[id] ?? id })),
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              filter === f.id
                ? "bg-[#07182e] text-white dark:bg-[#c6a15b] dark:text-[#07182e]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {entries.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <h2 className="font-display text-2xl font-semibold">No signups yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
            When visitors join the waitlist, they'll appear here with their name, email, and
            interest. Share the site with your Dollar Rules audience to get the first signups.
          </p>
        </div>
      ) : shown.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[var(--dim)]">
          No signups with this interest yet.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs tracking-wide text-[var(--dim)] uppercase">
                <th className="px-5 py-3 font-bold">Name</th>
                <th className="px-5 py-3 font-bold">Email</th>
                <th className="px-5 py-3 font-bold">Interest</th>
                <th className="px-5 py-3 font-bold">Referral code</th>
                <th className="px-5 py-3 font-bold">Referred by</th>
                <th className="px-5 py-3 text-right font-bold">Friends</th>
                <th className="px-5 py-3 text-right font-bold">Points</th>
                <th className="px-5 py-3 font-bold">Joined</th>
                <th className="px-5 py-3 font-bold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {shown.map((e) => (
                <tr key={e.id}>
                  <td className="px-5 py-3.5 font-bold">{e.name}</td>
                  <td className="px-5 py-3.5 text-[var(--dim)]">{e.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-xs font-bold">
                      {INTEREST_LABELS[e.interest] ?? e.interest}
                    </span>
                  </td>
                  <td className="tnum px-5 py-3.5 font-bold">{e.referral_code ?? "—"}</td>
                  <td className="tnum px-5 py-3.5 text-[var(--dim)]">
                    {e.referred_by_code ?? "—"}
                  </td>
                  <td className="tnum px-5 py-3.5 text-right font-bold">{e.referral_count}</td>
                  <td className="tnum px-5 py-3.5 text-right font-bold">{e.points}</td>
                  <td className="tnum px-5 py-3.5 text-[var(--dim)]">
                    {new Date(e.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => resetKey.mutate({ id: e.id, name: e.name })}
                      disabled={resetKey.isPending}
                      aria-label={`Reset dashboard access key for ${e.name}`}
                      className="rounded-lg px-2.5 py-2 text-xs font-extrabold text-[var(--gold)] transition-colors hover:bg-[var(--surface-alt)] disabled:opacity-40"
                    >
                      Reset key
                    </button>
                    <button
                      type="button"
                      onClick={() => remove.mutate(e.id)}
                      disabled={remove.isPending}
                      aria-label={`Remove ${e.name} from waitlist`}
                      className="rounded-lg p-2 text-[var(--dim)] transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:hover:bg-red-950"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ---------------------------------- footer --------------------------------- */

const SOCIAL_ICONS: Record<string, ReactNode> = {
  YouTube: <Youtube size={18} />,
  Instagram: <Instagram size={18} />,
  TikTok: <Music2 size={18} />,
  Facebook: <Facebook size={18} />,
};

function Footer({ go, isOwner }: { go: (p: Page) => void; isOwner: boolean }) {
  return (
    <footer className="bg-[#050f1e] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 pb-28 md:pb-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#c6a15b] font-display text-xl font-semibold text-[#07182e]">
                $
              </span>
              <span className="text-lg font-extrabold">Dollar Rules Finance</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              The home of Dollar Rules USA money education: plain-English lessons, honest
              calculators, and a waitlist for investing access through a licensed U.S. partner.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${s.label} ${s.handle}`}
                  className="flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-2 text-sm font-semibold text-white/85 transition-colors hover:border-[#c6a15b] hover:text-white"
                >
                  {SOCIAL_ICONS[s.label]}
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-sm font-extrabold tracking-wide text-[#c6a15b] uppercase">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-white/75">
              {NAV.map((item) => (
                <li key={item.page}>
                  <button type="button" onClick={() => go(item.page)} className="hover:text-white">
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => go("admin")} className="text-[#c6a15b] hover:text-white">
                  Owner: waitlist signups{isOwner ? "" : " (owner only)"}
                </button>
              </li>
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-extrabold tracking-wide text-[#c6a15b] uppercase">Contact</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Reach us through Dollar Rules USA on YouTube, Instagram, TikTok, or Facebook — links
              above. We read comments and messages there.
            </p>
            <button
              type="button"
              onClick={() => go("waitlist")}
              className="mt-5 flex items-center gap-2 rounded-xl bg-[#c6a15b] px-5 py-2.5 font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
            >
              Join the waitlist <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/45">
          <p>
            Dollar Rules Finance provides general financial education only. Nothing on this site is
            personalized financial, investment, tax, or legal advice, and nothing here is a
            recommendation to buy or sell any security. Investing involves risk, including possible
            loss of principal; past performance does not guarantee future results. Calculator and
            portfolio examples are hypothetical illustrations, not predictions or guarantees.
          </p>
          <p className="mt-3">
            Affiliate disclosure: some sections of this site are reserved for partner tools. When
            partner links go live, Dollar Rules Finance may earn a commission if you sign up
            through them, at no extra cost to you. Commissions never change our educational
            content, and partner products will always be labelled.
          </p>
          <p className="mt-3">
            Share trading is not currently offered. When launched, brokerage services will be
            provided only through a licensed U.S. broker-dealer partner, subject to its terms,
            disclosures, and eligibility requirements.
          </p>
          <p className="mt-3">
            Referral rewards: waitlist members may earn non-cash launch perks (points, Premium
            months, badges, early access) for friends who personally join with their referral
            code. Rewards are not cash, not commissions on investments or trading, and not
            guaranteed earnings; the program is single-level only and terms apply — see the
            Referrals page.
          </p>
          <p className="mt-4 font-semibold text-white/60">
            © {new Date().getFullYear()} Dollar Rules Finance. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------- monetization-ready sections ------------------------ */

function RecommendedTools({ go }: { go: (p: Page) => void }) {
  const tools = [
    {
      icon: <PiggyBank size={22} />,
      category: "High-yield savings",
      text: "Where your emergency fund earns interest while it waits. We're reviewing FDIC-insured accounts to feature here.",
    },
    {
      icon: <Wallet size={22} />,
      category: "Budgeting apps",
      text: "Tools that track spending and automate saving, matched to the budgeting checklist in our Solutions section.",
    },
    {
      icon: <Target size={22} />,
      category: "Credit monitoring",
      text: "Free score tracking and alerts, so you can watch the credit habits from our lessons actually move your number.",
    },
    {
      icon: <Receipt size={22} />,
      category: "Tax software",
      text: "Filing tools for W-2 earners, freelancers, and investors — including help with retirement account paperwork.",
    },
  ];
  return (
    <section className="bg-[var(--surface-alt)]">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle
            title="Recommended tools"
            sub="Products that pair with our lessons. Partner picks are being reviewed now — nothing is for sale here yet."
          />
          <span className="flex items-center gap-1.5 rounded-full bg-[#07182e] px-3 py-1 text-xs font-extrabold tracking-wide text-[#c6a15b] uppercase dark:bg-[#c6a15b] dark:text-[#07182e]">
            <Wrench size={13} /> Partner picks coming soon
          </span>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <article
              key={tool.category}
              className="flex flex-col rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-alt)] text-[var(--gold)]">
                {tool.icon}
              </span>
              <h3 className="mt-4 text-lg font-extrabold">{tool.category}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[var(--dim)]">{tool.text}</p>
              <p className="mt-4 text-xs font-bold tracking-wide text-[var(--dim)] uppercase">
                Partner spotlight — coming soon
              </p>
              <button
                type="button"
                onClick={() => go("waitlist")}
                aria-label={`Get notified about ${tool.category} partner picks`}
                className="mt-2 flex items-center gap-1.5 self-start text-sm font-extrabold text-[var(--gold)] hover:underline"
              >
                Notify me <ArrowRight size={16} />
              </button>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-[var(--dim)]">
          Affiliate disclosure: when partner links go live in this section, Dollar Rules Finance
          may earn a commission if you sign up through them — at no extra cost to you. Partner
          products will always be clearly labelled, commissions never change our lessons, and
          nothing here is a recommendation tailored to you.
        </p>
      </div>
    </section>
  );
}

function PremiumSection({ go }: { go: (p: Page) => void }) {
  const rows: { feature: string; free: boolean; premium: boolean }[] = [
    { feature: "All core lessons & checklists", free: true, premium: true },
    { feature: "Compound, retirement, debt & emergency calculators", free: true, premium: true },
    { feature: "Waitlist access for investing launch", free: true, premium: true },
    { feature: "Advanced calculators (tax, mortgage, net worth)", free: false, premium: true },
    { feature: "Premium lesson library & monthly deep-dives", free: false, premium: true },
    { feature: "Printable action plans & progress tracking", free: false, premium: true },
    { feature: "Early access to new tools and partner offers", free: false, premium: true },
  ];
  const cell = (included: boolean, label: string) =>
    included ? (
      <span className="flex justify-center text-[var(--green)]" role="img" aria-label={`${label}: included`}>
        <Check size={19} />
      </span>
    ) : (
      <span className="flex justify-center text-[var(--dim)]/60" role="img" aria-label={`${label}: not included`}>
        <Minus size={19} />
      </span>
    );
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold tracking-[0.18em] text-[var(--gold)] uppercase">
            <Crown size={17} /> Premium membership
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Free forever for the basics. Premium for going deeper.
          </h2>
          <p className="mt-4 leading-relaxed text-[var(--dim)]">
            The lessons, checklists, and core calculators on this site stay free. A Premium
            membership with advanced tools and a deeper lesson library is in the works — pricing
            will be announced at launch, and nothing is charged today. Waitlist members hear first
            and get founding-member pricing — and referral rewards can earn you Premium months
            free: invite 5 friends for Starter, 25 for Builder, 100 for Ambassador.
          </p>
          <button
            type="button"
            onClick={() => go("waitlist")}
            className="mt-6 flex items-center gap-2 rounded-xl bg-[#07182e] px-6 py-3 font-extrabold text-white transition-colors hover:bg-[#0d2748] dark:bg-[#c6a15b] dark:text-[#07182e] dark:hover:bg-[#d4b273]"
          >
            Join the waitlist for Premium <ArrowRight size={18} />
          </button>
          <p className="mt-3 text-xs text-[var(--dim)]">
            Launching soon — no payment is taken on this site today.
          </p>
        </div>
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="px-5 py-4 font-bold">What's included</th>
                <th className="px-3 py-4 text-center font-extrabold">
                  Free
                  <span className="block text-xs font-semibold text-[var(--dim)]">$0, today</span>
                </th>
                <th className="bg-[#07182e] px-3 py-4 text-center font-extrabold text-white">
                  Premium
                  <span className="block text-xs font-semibold text-[#c6a15b]">
                    Launching soon
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {rows.map((row) => (
                <tr key={row.feature}>
                  <td className="px-5 py-3.5 font-semibold">{row.feature}</td>
                  <td className="px-3 py-3.5">{cell(row.free, `Free, ${row.feature}`)}</td>
                  <td className="bg-[#07182e]/[0.04] px-3 py-3.5 dark:bg-white/[0.04]">
                    {cell(row.premium, `Premium, ${row.feature}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- referrals -------------------------------- */

function ReferralPromo({ go }: { go: (p: Page) => void }) {
  const steps = [
    {
      title: "Join free, get your code",
      text: "Join the waitlist and you instantly get a personal referral code — no purchase, no investment, ever.",
    },
    {
      title: "Share it with friends",
      text: `Send your code on WhatsApp, X, Facebook, or email. Each friend who joins with it earns you ${REFERRAL_POINTS_PER_SIGNUP} reward points.`,
    },
    {
      title: "Unlock launch rewards",
      text: "5 friends unlocks Starter, 25 Builder, 100 Ambassador — free Premium months, early access, and badges at launch.",
    },
  ];
  return (
    <section className="bg-[#07182e] text-white">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">
              <Gift size={17} /> Referral rewards
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Invite friends, earn Premium rewards.
            </h2>
            <p className="mt-3 leading-relaxed text-white/70">
              Dollar Rules grows because people share it. Now sharing pays you back — in free
              Premium months and early access when we launch.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {REFERRAL_TIERS.map((tier) => (
              <span
                key={tier.name}
                className="rounded-full border border-[#c6a15b]/50 px-3.5 py-1.5 text-sm font-bold text-[#c6a15b]"
              >
                {tier.name} · {tier.min} friends
              </span>
            ))}
          </div>
        </div>
        <ol className="mt-9 grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="font-display text-5xl leading-none font-semibold text-[#c6a15b]">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-extrabold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-9 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => go("waitlist")}
            className="flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
          >
            Join free & get my code <ArrowRight size={18} />
          </button>
          <button
            type="button"
            onClick={() => go("referrals")}
            className="rounded-xl border border-white/30 px-6 py-3 font-bold text-white transition-colors hover:bg-white/10"
          >
            See rewards & leaderboard
          </button>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-white/50">
          Referral rewards are non-cash launch perks (points, Premium months, badges, early
          access). This is a referral rewards program, not an investment or income opportunity:
          rewards are never cash, never commissions on anyone's investments or trading, and never
          guaranteed earnings. Single-level only — you earn for friends you personally invite.
          Terms apply; see the Referrals page.
        </p>
      </div>
    </section>
  );
}

function ShareButtons({ code }: { code: string }) {
  const text = inviteText(code);
  const encoded = encodeURIComponent(text);
  const linkClass =
    "flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--text)] transition-colors hover:border-[var(--gold-bright)]";
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`https://wa.me/?text=${encoded}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Share your referral invite on WhatsApp"
        className={linkClass}
      >
        <MessageCircle size={16} className="text-[var(--green)]" /> WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encoded}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Share your referral invite on X"
        className={linkClass}
      >
        <Share2 size={16} /> Share on X
      </a>
      <a
        href="https://www.facebook.com/"
        target="_blank"
        rel="noreferrer"
        aria-label="Copy your invite and open Facebook to paste it"
        onClick={() => void copyText(text)}
        className={linkClass}
      >
        <Facebook size={16} /> Copy & open Facebook
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent("Join me on Dollar Rules Finance")}&body=${encoded}`}
        aria-label="Share your referral invite by email"
        className={linkClass}
      >
        <Mail size={16} /> Email
      </a>
      <CopyButton text={text} label="Copy invite message" className={linkClass} />
      <CopyButton text={code} label="Copy code" className={linkClass} />
    </div>
  );
}

function ReferralDashboard({ go }: { go: (p: Page) => void }) {
  const [email, setEmail] = useState(() => {
    try {
      return sessionStorage.getItem("drf_ref_email") ?? "";
    } catch {
      return "";
    }
  });
  const [code, setCode] = useState(() => {
    try {
      return sessionStorage.getItem("drf_ref_key") ?? "";
    } catch {
      return "";
    }
  });
  const [error, setError] = useState("");
  const lookup = useMutation({
    mutationFn: (args: { email: string; accessKey: string }) =>
      api.getReferralDashboard(args),
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again."),
  });

  // If the member just joined on this device, open their dashboard directly.
  useEffect(() => {
    if (email && code && !lookup.isSuccess && !lookup.isPending) {
      lookup.mutate({ email, accessKey: code });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter the email you joined the waitlist with.");
      return;
    }
    if (!code.trim()) {
      setError("Please enter your private access key.");
      return;
    }
    setError("");
    lookup.mutate({ email: email.trim().toLowerCase(), accessKey: code.trim().toUpperCase() });
  };

  const data = lookup.data;
  const progressPct =
    data?.found && data.nextTierAt
      ? Math.min(100, Math.round((data.referralCount / data.nextTierAt) * 100))
      : 100;

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <h2 className="font-display text-3xl font-semibold">My referral dashboard</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        Enter the email you joined with and your private access key (shown once when you signed
        up — not your public referral code) to see your points, tier, and friends who joined
        through you.
      </p>
      <form onSubmit={submit} className="mt-6" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ref-email" className="text-sm font-semibold">
              Your email
            </label>
            <input
              name="email"
              id="ref-email"
              aria-label="Your email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[var(--text)] outline-none placeholder:text-[var(--dim)]/70 focus:border-[var(--gold-bright)]"
            />
          </div>
          <div>
            <label htmlFor="ref-code" className="text-sm font-semibold">
              Private access key
            </label>
            <input
              name="accessKey"
              id="ref-code"
              aria-label="Private access key"
              autoComplete="off"
              placeholder="e.g. K7PX-2M9Q"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="tnum mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 tracking-wide text-[var(--text)] uppercase outline-none placeholder:text-[var(--dim)]/70 focus:border-[var(--gold-bright)]"
            />
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={lookup.isPending}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#07182e] px-6 py-3 font-extrabold text-white transition-colors hover:bg-[#0d2748] disabled:opacity-60 sm:w-auto dark:bg-[#c6a15b] dark:text-[#07182e] dark:hover:bg-[#d4b273]"
        >
          {lookup.isPending ? "Loading…" : "View my dashboard"} <ArrowRight size={18} />
        </button>
      </form>

      {data && !data.found && (
        <div role="status" className="mt-6 rounded-2xl bg-[var(--surface-alt)] p-5">
          <p className="font-extrabold">No match for that email + access key.</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
            Check both and try again — the access key is the private key shown once at signup,
            not your public referral code. Lost it? Message Dollar Rules USA on social media and
            we'll issue a new one. Not on the waitlist yet? Join free and you'll get your own
            referral code instantly.
          </p>
          <button
            type="button"
            onClick={() => go("waitlist")}
            className="mt-3 flex items-center gap-1.5 text-sm font-extrabold text-[var(--gold)] hover:underline"
          >
            Join the waitlist <ArrowRight size={16} />
          </button>
        </div>
      )}

      {data?.found && data.referralCode && (
        <div className="mt-7 border-t border-[var(--border)] pt-6">
          <p className="text-sm font-semibold text-[var(--dim)]">
            Welcome back{data.name ? `, ${data.name.split(/\s+/)[0]}` : ""} — share your code:
          </p>
          <p className="tnum mt-1 text-4xl font-extrabold tracking-wide">{data.referralCode}</p>
          <div className="mt-4">
            <ShareButtons code={data.referralCode} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
            Friends can also join with your referral link by adding{" "}
            <span className="tnum font-bold text-[var(--text)]">?ref={data.referralCode}</span> to
            the site address — the code fills in automatically on the signup form.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { label: "Friends joined", value: String(data.referralCount) },
              { label: "Reward points", value: String(data.points) },
              { label: "Current tier", value: data.tier ?? "Member" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-[var(--surface-alt)] p-4 text-center">
                <p className="text-xs font-bold tracking-wide text-[var(--dim)] uppercase">
                  {stat.label}
                </p>
                <p className="tnum mt-1 text-2xl font-extrabold">{stat.value}</p>
              </div>
            ))}
          </div>

          {data.nextTier && data.nextTierAt ? (
            <div className="mt-6">
              <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
                <span>
                  {data.nextTierAt - data.referralCount} more{" "}
                  {data.nextTierAt - data.referralCount === 1 ? "friend" : "friends"} to reach{" "}
                  {data.nextTier}
                </span>
                <span className="tnum text-[var(--dim)]">
                  {data.referralCount} / {data.nextTierAt}
                </span>
              </div>
              <div
                className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--surface-alt)]"
                role="progressbar"
                aria-valuenow={data.referralCount}
                aria-valuemin={0}
                aria-valuemax={data.nextTierAt}
                aria-label={`Progress to ${data.nextTier} tier`}
              >
                <div
                  className="h-full rounded-full bg-[#c6a15b] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="mt-6 flex items-center gap-2 font-extrabold text-[var(--gold)]">
              <Trophy size={19} /> Ambassador tier reached — top of the program. Thank you!
            </p>
          )}

          <h3 className="mt-7 text-base font-extrabold">Friends who joined through you</h3>
          {data.recentReferrals.length === 0 ? (
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              No one yet — share your code above and your first friend earns you{" "}
              {REFERRAL_POINTS_PER_SIGNUP} points.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border)]">
              {data.recentReferrals.map((ref, i) => (
                <li key={`${ref.displayName}-${i}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="flex items-center gap-2 font-bold">
                    <Users size={15} className="text-[var(--gold)]" /> {ref.displayName}
                  </span>
                  <span className="text-[var(--dim)]">
                    {INTEREST_LABELS[ref.interest] ?? ref.interest} ·{" "}
                    {new Date(ref.joined_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span className="tnum font-extrabold text-[var(--green)]">
                    +{REFERRAL_POINTS_PER_SIGNUP} pts
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Leaderboard() {
  const board = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => api.getLeaderboard({}),
  });
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <h2 className="font-display flex items-center gap-2.5 text-3xl font-semibold">
        <Trophy size={26} className="text-[var(--gold)]" /> Top referrers
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        Ranked by friends personally invited. Names show first name and last initial only — your
        email is never displayed.
      </p>
      {board.isPending ? (
        <p className="mt-6 text-[var(--dim)]">Loading leaderboard…</p>
      ) : board.error ? (
        <p role="alert" className="mt-6 font-semibold text-red-600 dark:text-red-400">
          Couldn't load the leaderboard. Please try again.
        </p>
      ) : board.data.leaders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] p-8 text-center">
          <p className="font-display text-2xl font-semibold">The board is wide open</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
            No referrals counted yet. Join the waitlist, share your code with one friend, and
            you'll be the first name up here.
          </p>
        </div>
      ) : (
        <ol className="mt-6 divide-y divide-[var(--border)]">
          {board.data.leaders.map((leader, i) => (
            <li key={`${leader.displayName}-${i}`} className="flex items-center gap-4 py-3.5">
              <span
                className={`font-display w-8 text-2xl font-semibold ${
                  i < 3 ? "text-[var(--gold)]" : "text-[var(--dim)]"
                }`}
              >
                {i + 1}
              </span>
              <span className="flex-1">
                <span className="block font-extrabold">{leader.displayName}</span>
                <span className="block text-xs font-semibold tracking-wide text-[var(--dim)] uppercase">
                  {leader.tier}
                </span>
              </span>
              <span className="tnum text-right">
                <span className="block font-extrabold">
                  {leader.referralCount} {leader.referralCount === 1 ? "friend" : "friends"}
                </span>
                <span className="block text-xs font-semibold text-[var(--dim)]">
                  {leader.points} points
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {board.data && board.data.totalMembers > 0 && (
        <p className="tnum mt-5 text-xs font-semibold text-[var(--dim)]">
          {board.data.totalMembers} members on the waitlist · {board.data.totalAttributed} joined
          through a friend's referral
        </p>
      )}
    </div>
  );
}

function ReferralsPage({ go }: { go: (p: Page) => void }) {
  const rules = [
    "Single-level only: you earn points only for people you personally invite with your code — never for their friends, and there are no downline levels.",
    "Rewards are non-cash launch perks: points, free Premium months, early access, and badges. They are not money, cannot be withdrawn, and are never commissions on anyone's investments, deposits, or trading.",
    "Joining is free and no purchase or investment is ever required to earn rewards. This program is not an investment or income opportunity, and no earnings are guaranteed.",
    "One signup per person: duplicate emails, address variations of the same inbox, self-referrals, and fake or automated signups earn nothing and may be removed.",
    "Reward tiers are based on your own direct referral count: Starter at 5, Builder at 25, Ambassador at 100 referred friends.",
    "Premium months are applied when Premium launches; if launch plans change, rewards of similar value will be offered. We may change or end the program, and may disqualify accounts that abuse it.",
    "Your email is never shown publicly. The leaderboard displays first name and last initial only.",
    "Your referral code is public — share it freely. Your dashboard access key is private: it is shown once at signup, never share it, and it is the only way to open your dashboard.",
  ];
  return (
    <>
      <section className="bg-[#07182e] text-white">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-14">
          <p className="flex items-center gap-2 text-sm font-bold tracking-[0.18em] text-[#c6a15b] uppercase">
            <Gift size={17} /> Referral rewards
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Invite friends. Earn Premium rewards.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">
            Every waitlist member gets a personal referral code. Each friend who joins with your
            code earns you {REFERRAL_POINTS_PER_SIGNUP} points — reach 5, 25, or 100 friends to
            unlock free Premium months, early access, and Ambassador status at launch.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => go("waitlist")}
              className="flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 text-base font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
            >
              Join free & get my code <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle
          title="How it works"
          sub="Three steps, no purchase, no investment — just sharing something useful."
        />
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            {
              title: "Get your code",
              text: "Join the waitlist free and your personal referral code appears instantly, with a private access key for your dashboard. Already joined? Open your dashboard below with your email and access key.",
            },
            {
              title: "Share with friends",
              text: "Send your invite on WhatsApp, X, Facebook, or email. Friends enter your code when they join — or open your referral link and it's filled in for them.",
            },
            {
              title: "Earn launch rewards",
              text: `Every friend who joins earns you ${REFERRAL_POINTS_PER_SIGNUP} points. Tiers unlock free Premium months, early access, and leaderboard badges.`,
            },
          ].map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="font-display text-5xl leading-none font-semibold text-[var(--gold)]">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-extrabold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {REFERRAL_TIERS.map((tier) => (
            <article
              key={tier.name}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <p className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-lg font-extrabold">
                  <Trophy size={19} className="text-[var(--gold)]" /> {tier.name}
                </span>
                <span className="tnum rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-extrabold text-[var(--dim)]">
                  {tier.min} friends
                </span>
              </p>
              <p className="mt-3 font-bold text-[var(--text)]">{tier.reward}</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{tier.extra}</p>
              <p className="tnum mt-3 text-xs font-semibold text-[var(--dim)]">
                = {tier.min * REFERRAL_POINTS_PER_SIGNUP} reward points
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-start gap-6 px-4 pb-14 lg:grid-cols-[1.2fr_1fr]">
        <ReferralDashboard go={go} />
        <Leaderboard />
      </section>

      <section className="bg-[var(--surface-alt)]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <SectionTitle
            title="Program rules, in plain English"
            sub="Fair, simple, and legal by design — rewards for sharing, never for recruiting into an investment."
          />
          <ul className="mt-7 max-w-3xl space-y-3.5">
            {rules.map((rule) => (
              <li key={rule} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--dim)]">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--gold)]" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#07182e] p-7 text-white">
            <div>
              <h2 className="font-display text-2xl font-semibold">Your friends are waiting.</h2>
              <p className="mt-1 text-sm text-white/70">
                Join free, get your code, and start earning launch rewards today.
              </p>
            </div>
            <button
              type="button"
              onClick={() => go("waitlist")}
              className="flex items-center gap-2 rounded-xl bg-[#c6a15b] px-6 py-3 font-extrabold text-[#07182e] transition-colors hover:bg-[#d4b273]"
            >
              Join the waitlist <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
