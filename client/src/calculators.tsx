import { useMemo, useState } from "react";
import {
Area,
AreaChart,
CartesianGrid,
ResponsiveContainer,
Tooltip,
XAxis,
YAxis,
} from "recharts";

export function fmtMoney(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function compoundSeries(
  initial: number,
  monthly: number,
  years: number,
  annualReturnPct: number,
): { year: number; balance: number; contributed: number }[] {
  const r = annualReturnPct / 100 / 12;
  const points = [{ year: 0, balance: Math.round(initial), contributed: Math.round(initial) }];
  let balance = initial;
  for (let m = 1; m <= years * 12; m++) {
    balance = balance * (1 + r) + monthly;
    if (m % 12 === 0) {
      points.push({
        year: m / 12,
        balance: Math.round(balance),
        contributed: Math.round(initial + monthly * m),
      });
    }
  }
  return points;
}

interface FieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  onChange: (v: number) => void;
}

export function SliderField({ label, value, min, max, step, prefix, suffix, onChange }: FieldProps) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={`num-${label}`} className="text-sm font-semibold text-[var(--text)]">
          {label}
        </label>
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2">
          {prefix && <span className="text-sm text-[var(--dim)]">{prefix}</span>}
          <input
            id={`num-${label}`}
            aria-label={label}
            type="number"
            className="tnum w-20 bg-transparent py-1 text-right text-sm font-bold text-[var(--text)] outline-none"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
          />
          {suffix && <span className="text-sm text-[var(--dim)]">{suffix}</span>}
        </div>
      </div>
      <input
        aria-label={`${label} slider`}
        type="range"
        className="mt-1 w-full"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function GrowthChart({
  data,
  xLabel,
}: {
  data: { x: number; balance: number; contributed?: number }[];
  xLabel: string;
}) {
  return (
    <div className="h-56 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="balFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c6a15b" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#c6a15b" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="x"
            tick={{ fontSize: 11, fill: "var(--dim)" }}
            tickLine={false}
            axisLine={false}
            label={{ value: xLabel, position: "insideBottomRight", fontSize: 11, fill: "var(--dim)" }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--dim)" }}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(v: number) =>
              v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`
            }
          />
          <Tooltip
            formatter={(v: number, name: string) => [fmtMoney(v), name]}
            labelFormatter={(x: number) => `${xLabel}: ${x}`}
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              color: "var(--text)",
              fontSize: 13,
            }}
          />
          <Area
            type="monotone"
            dataKey="balance"
            name="Projected balance"
            stroke="#c6a15b"
            strokeWidth={2.5}
            fill="url(#balFill)"
          />
          {data.some((d) => d.contributed !== undefined) && (
            <Area
              type="monotone"
              dataKey="contributed"
              name="You contributed"
              stroke="#178a5b"
              strokeWidth={2}
              fill="#178a5b"
              fillOpacity={0.12}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function ResultStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-xl bg-[var(--surface-alt)] px-4 py-3">
      <p className="text-xs font-semibold tracking-wide text-[var(--dim)] uppercase">{label}</p>
      <p
        className={`tnum mt-1 text-xl font-extrabold ${accent ? "text-[var(--green)]" : "text-[var(--text)]"}`}
      >
        {value}
      </p>
    </div>
  );
}

const DISCLAIMER =
  "Hypothetical illustration only. It assumes a steady return that real markets never deliver, and it is not a guarantee or prediction of future results. Investing involves risk, including possible loss of principal.";

export function CompoundCalculator() {
  const [initial, setInitial] = useState(1000);
  const [monthly, setMonthly] = useState(200);
  const [years, setYears] = useState(20);
  const [ret, setRet] = useState(7);
  const series = useMemo(
    () => compoundSeries(initial, monthly, years, ret),
    [initial, monthly, years, ret],
  );
  const last = series[series.length - 1] ?? { balance: 0, contributed: 0 };
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-4">
        <SliderField label="Starting amount" value={initial} min={0} max={50000} step={100} prefix="$" onChange={setInitial} />
        <SliderField label="Monthly contribution" value={monthly} min={0} max={2000} step={10} prefix="$" onChange={setMonthly} />
        <SliderField label="Years invested" value={years} min={1} max={45} step={1} suffix="yrs" onChange={setYears} />
        <SliderField label="Hypothetical annual return" value={ret} min={0} max={12} step={0.5} suffix="%" onChange={setRet} />
        <div className="grid grid-cols-3 gap-2">
          <ResultStat label="Projected value" value={fmtMoney(last.balance)} accent />
          <ResultStat label="You put in" value={fmtMoney(last.contributed)} />
          <ResultStat label="Hypothetical growth" value={fmtMoney(last.balance - last.contributed)} />
        </div>
      </div>
      <div>
        <GrowthChart
          data={series.map((p) => ({ x: p.year, balance: p.balance, contributed: p.contributed }))}
          xLabel="Year"
        />
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{DISCLAIMER}</p>
      </div>
    </div>
  );
}

export function RetirementCalculator() {
  const [age, setAge] = useState(30);
  const [retireAge, setRetireAge] = useState(65);
  const [saved, setSaved] = useState(10000);
  const [monthly, setMonthly] = useState(400);
  const [ret, setRet] = useState(7);
  const years = Math.max(1, retireAge - age);
  const series = useMemo(
    () => compoundSeries(saved, monthly, years, ret),
    [saved, monthly, years, ret],
  );
  const last = series[series.length - 1] ?? { balance: 0, contributed: 0 };
  const monthlyIncome = (last.balance * 0.04) / 12;
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-4">
        <SliderField label="Your age today" value={age} min={18} max={70} step={1} suffix="yrs" onChange={(v) => { setAge(v); if (retireAge <= v) setRetireAge(Math.min(80, v + 5)); }} />
        <SliderField label="Retirement age" value={retireAge} min={40} max={80} step={1} suffix="yrs" onChange={(v) => setRetireAge(Math.max(v, age + 1))} />
        <SliderField label="Already saved" value={saved} min={0} max={250000} step={1000} prefix="$" onChange={setSaved} />
        <SliderField label="Monthly contribution" value={monthly} min={0} max={3000} step={25} prefix="$" onChange={setMonthly} />
        <SliderField label="Hypothetical annual return" value={ret} min={0} max={12} step={0.5} suffix="%" onChange={setRet} />
        <div className="grid grid-cols-2 gap-2">
          <ResultStat label={`Projected at ${retireAge}`} value={fmtMoney(last.balance)} accent />
          <ResultStat label="You put in" value={fmtMoney(last.contributed)} />
        </div>
        <p className="text-sm text-[var(--dim)]">
          Using the rough 4% rule of thumb, that balance might support about{" "}
          <strong className="tnum text-[var(--text)]">{fmtMoney(monthlyIncome)}/month</strong> in
          retirement income before taxes. The 4% rule is a planning shortcut, not a promise.
        </p>
      </div>
      <div>
        <GrowthChart
          data={series.map((p) => ({ x: age + p.year, balance: p.balance, contributed: p.contributed }))}
          xLabel="Age"
        />
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{DISCLAIMER}</p>
      </div>
    </div>
  );
}

export function DebtCalculator() {
  const [balance, setBalance] = useState(5000);
  const [apr, setApr] = useState(24);
  const [payment, setPayment] = useState(200);
  const result = useMemo(() => {
    const r = apr / 100 / 12;
    let bal = balance;
    let months = 0;
    let interest = 0;
    const points = [{ x: 0, balance: Math.round(bal) }];
    while (bal > 0 && months < 600) {
      const monthInterest = bal * r;
      if (payment <= monthInterest) return { never: true, months: 0, interest: 0, points };
      interest += monthInterest;
      bal = bal + monthInterest - payment;
      months++;
      if (months % 6 === 0 || bal <= 0) {
        points.push({ x: Math.round((months / 12) * 10) / 10, balance: Math.max(0, Math.round(bal)) });
      }
    }
    return { never: false, months, interest, points };
  }, [balance, apr, payment]);
  const payoffDate = new Date();
  payoffDate.setMonth(payoffDate.getMonth() + result.months);
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-4">
        <SliderField label="Debt balance" value={balance} min={100} max={50000} step={100} prefix="$" onChange={setBalance} />
        <SliderField label="Interest rate (APR)" value={apr} min={0} max={36} step={0.5} suffix="%" onChange={setApr} />
        <SliderField label="Monthly payment" value={payment} min={25} max={2000} step={5} prefix="$" onChange={setPayment} />
        {result.never ? (
          <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            This payment doesn't even cover the monthly interest — the balance would grow, not
            shrink. Increase the payment to start making progress.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <ResultStat label="Debt-free in" value={`${result.months} mo`} accent />
              <ResultStat label="Payoff date" value={payoffDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })} />
              <ResultStat label="Total interest" value={fmtMoney(result.interest)} />
            </div>
            <p className="text-sm text-[var(--dim)]">
              Total cost:{" "}
              <strong className="tnum text-[var(--text)]">{fmtMoney(balance + result.interest)}</strong>{" "}
              — that's {fmtMoney(result.interest)} paid just for borrowing. Every extra dollar per
              month shortens the road.
            </p>
          </>
        )}
      </div>
      <div>
        <GrowthChart data={result.points} xLabel="Years" />
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          Assumes a fixed payment and APR with no new charges or fees. Your actual payoff depends
          on your issuer's terms.
        </p>
      </div>
    </div>
  );
}

export function EmergencyCalculator() {
  const [essentials, setEssentials] = useState(3000);
  const [months, setMonths] = useState(4);
  const [saved, setSaved] = useState(1000);
  const [monthly, setMonthly] = useState(250);
  const target = essentials * months;
  const gap = Math.max(0, target - saved);
  const monthsToGoal = monthly > 0 ? Math.ceil(gap / monthly) : Infinity;
  const pct = Math.min(100, Math.round((saved / Math.max(1, target)) * 100));
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-4">
        <SliderField label="Monthly essential expenses" value={essentials} min={500} max={10000} step={50} prefix="$" onChange={setEssentials} />
        <SliderField label="Months of cover" value={months} min={1} max={12} step={1} suffix="mo" onChange={setMonths} />
        <SliderField label="Already saved" value={saved} min={0} max={50000} step={100} prefix="$" onChange={setSaved} />
        <SliderField label="Monthly saving" value={monthly} min={0} max={2000} step={10} prefix="$" onChange={setMonthly} />
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <ResultStat label="Your target" value={fmtMoney(target)} accent />
          <ResultStat label="Still to save" value={fmtMoney(gap)} />
          <ResultStat
            label="Time to goal"
            value={gap === 0 ? "Done" : Number.isFinite(monthsToGoal) ? `${monthsToGoal} mo` : "—"}
          />
        </div>
        <div>
          <div className="flex justify-between text-sm font-semibold text-[var(--text)]">
            <span>Progress</span>
            <span className="tnum">{pct}%</span>
          </div>
          <div
            className="mt-2 h-4 overflow-hidden rounded-full bg-[var(--surface-alt)]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Emergency fund progress"
          >
            <div
              className="h-full rounded-full bg-[var(--green)] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
            {gap === 0
              ? "You've hit your target. Keep it in a separate high-yield savings account and refill it first after any withdrawal."
              : `Saving ${fmtMoney(monthly)} a month gets you to ${months} month${months === 1 ? "" : "s"} of essential expenses in about ${Number.isFinite(monthsToGoal) ? monthsToGoal : "—"} months. A first milestone of $1,000 already covers most everyday surprises.`}
          </p>
        </div>
      </div>
    </div>
  );
}
