export type Page =
  | "home"
  | "invest"
  | "solutions"
  | "calculators"
  | "learn"
  | "referrals"
  | "waitlist"
  | "admin";

// Single-level referral rewards: points and tiers come only from people a
// member personally referred. Rewards are non-cash launch perks — never cash
// commissions, and never tied to anyone's investments or trading.
export const REFERRAL_POINTS_PER_SIGNUP = 10;

export const REFERRAL_TIERS = [
  {
    name: "Starter",
    min: 5,
    reward: "1 month of Premium free at launch",
    extra: "Starter badge on the leaderboard",
  },
  {
    name: "Builder",
    min: 25,
    reward: "3 months of Premium free at launch",
    extra: "Early access before public opening + Builder badge",
  },
  {
    name: "Ambassador",
    min: 100,
    reward: "12 months of Premium free at launch",
    extra: "Founding Ambassador badge + first access to new tools",
  },
];

export const SOCIALS = [
  { label: "YouTube", handle: "@DollarRulesUSA", href: "https://www.youtube.com/@DollarRulesUSA" },
  { label: "Instagram", handle: "@dollarrulesusa", href: "https://www.instagram.com/dollarrulesusa/" },
  { label: "TikTok", handle: "@dollarrulesusa", href: "https://www.tiktok.com/@dollarrulesusa" },
  { label: "Facebook", handle: "Dollar Rules USA", href: "https://web.facebook.com/DollarRulesUSA/" },
];

export interface Lesson {
  id: string;
  tag: string;
  title: string;
  hook: string;
  minutes: number;
  body: string[];
  takeaway: string;
  action: { label: string; page: Page };
}

export const LESSONS: Lesson[] = [
  {
    id: "minimum-payment-trap",
    tag: "Debt",
    title: "Your Minimum Payment Is a Trap",
    hook: "Paying only the minimum keeps you in debt for years. Here's the math banks don't put on the statement.",
    minutes: 3,
    body: [
      "When your credit card statement arrives, the \"minimum payment\" looks like the amount you're supposed to pay. It isn't. It's the smallest amount the card company will accept without marking you late — and it's designed so your balance shrinks as slowly as possible.",
      "Here's why it hurts: interest is charged on whatever balance remains. If you pay only the minimum, most of your payment goes to interest, and only a sliver reduces what you actually owe. Next month, interest is charged again on almost the same balance. A few thousand dollars of card debt at a typical APR can take many years to clear this way, and the interest alone can add up to thousands of dollars.",
      "The fix is simple, even if it isn't easy: pick a fixed payment you can afford — anything comfortably above the minimum — and keep paying that same amount every month, even as the required minimum drops. Because the payment stays fixed while the balance falls, more and more of each payment attacks the principal. That's how the same debt disappears in a fraction of the time.",
      "If you have several cards, aim the extra money at the card with the highest interest rate first while paying minimums on the rest. Every dollar of high-rate debt you kill stops the most expensive interest.",
    ],
    takeaway: "The minimum payment is a floor, not a plan. A fixed payment above the minimum is how card debt actually dies.",
    action: { label: "Run your debt payoff numbers", page: "calculators" },
  },
  {
    id: "credit-utilization",
    tag: "Credit Score",
    title: "Credit Utilization: The 30% Rule",
    hook: "Using too much of your credit limit can drag your score down — even if you pay on time, every time.",
    minutes: 3,
    body: [
      "Your credit utilization is simply how much of your available credit you're using. If your card limit is $5,000 and your balance is $2,500, your utilization is 50%. It's one of the biggest factors in your credit score, second only to paying on time.",
      "A common rule of thumb is to keep utilization under 30% of your limit — and lower is generally better. People with the strongest scores often use less than 10%. High utilization signals to lenders that you may be stretched thin, even if you've never missed a payment.",
      "One detail most people miss: utilization is usually reported based on your statement balance, not what you owe after you pay. So even if you pay in full every month, a high statement balance can still be reported. Paying part of your balance before the statement closing date lowers the number that gets reported.",
      "You can also lower utilization by asking your card issuer for a higher limit — as long as you don't spend up to it. Same balance, bigger limit, lower percentage.",
    ],
    takeaway: "Keep reported balances under 30% of your limit — under 10% if you can — and pay before the statement closes, not just before the due date.",
    action: { label: "See the credit score checklist", page: "solutions" },
  },
  {
    id: "fifty-at-25-vs-35",
    tag: "Investing",
    title: "$50 a Month at 25 vs. 35",
    hook: "Starting ten years earlier can matter more than investing twice as much. Time in the market is the real multiplier.",
    minutes: 4,
    body: [
      "Imagine two people who both invest $50 a month until age 65. One starts at 25, the other at 35. The early starter contributes $24,000 over 40 years; the late starter contributes $18,000 over 30 years — only $6,000 less.",
      "But compounding rewards time far more than it rewards the extra contributions. At a purely hypothetical 8% average annual return (not a promise — markets don't move in straight lines), the early starter's account could grow to roughly $175,000, while the late starter's reaches roughly $75,000. Same $50. Same return. The only difference is ten years.",
      "Why such a gap? Because growth builds on growth. In the early years, returns are small. In the later years, the account is large enough that a single year's growth can exceed everything contributed in the first decade. Starting early buys you more of those powerful later years.",
      "The lesson isn't that 35 is too late — it isn't. It's that \"I'll start when I earn more\" is the most expensive sentence in personal finance. Start with the amount you have, automate it, and raise it as your income grows.",
    ],
    takeaway: "You can't buy back time. A small amount started now usually beats a bigger amount started later.",
    action: { label: "Try the compound growth calculator", page: "calculators" },
  },
  {
    id: "roth-ira-basics",
    tag: "Retirement",
    title: "Roth IRA, Explained Simply",
    hook: "Pay tax now, withdraw tax-free later. Why so many Americans open a Roth IRA before anything else.",
    minutes: 4,
    body: [
      "A Roth IRA is a retirement account you open yourself, separate from any employer plan. You contribute money you've already paid tax on. The money then grows inside the account, and qualified withdrawals in retirement — including all the growth — come out tax-free.",
      "That trade is especially powerful when you're young or in a lower tax bracket today than you expect later. You pay tax at today's rate on a small amount, and never pay tax again on decades of growth.",
      "There are rules: the IRS sets annual contribution limits and income limits that can change over time, and you generally need earned income to contribute. Withdrawals of earnings before age 59½ can trigger taxes and penalties, though your original contributions can typically be withdrawn without penalty. Always check the current IRS rules before contributing.",
      "A Roth IRA is a container, not an investment. Opening one isn't enough — you still choose what to hold inside it, such as a diversified index fund. Money sitting in cash inside a Roth IRA isn't growing.",
    ],
    takeaway: "Taxed going in, tax-free coming out. For many younger savers, that's the best deal in the tax code — but you still have to invest the money inside it.",
    action: { label: "Estimate your retirement savings", page: "calculators" },
  },
  {
    id: "emergency-fund",
    tag: "Safety Net",
    title: "The Emergency Fund That Actually Works",
    hook: "One car repair shouldn't become credit card debt. Build the buffer that keeps surprises boring.",
    minutes: 3,
    body: [
      "An emergency fund is cash set aside for the expenses you can't predict: a job loss, a medical bill, a dead transmission. Its job isn't to grow — it's to keep a bad week from turning into high-interest debt.",
      "A common target is three to six months of essential expenses: rent or mortgage, utilities, groceries, insurance, minimum payments. If your income is variable or you're the sole earner, aim for the higher end. If that number feels impossible, start with a first milestone of $1,000, then one month, and build from there.",
      "Keep it in a separate savings account — ideally a high-yield savings account — so it's easy to reach in a real emergency but not so visible that it leaks into everyday spending. It should not be invested in the stock market; you may need it exactly when markets are down.",
      "Automate a transfer on payday, even a small one. An emergency fund built $25 at a time beats a perfect plan you never start.",
    ],
    takeaway: "Three to six months of essentials, in cash, in a separate account. Boring on purpose — that's the point.",
    action: { label: "Calculate your emergency fund target", page: "calculators" },
  },
  {
    id: "index-funds",
    tag: "Investing",
    title: "Index Funds: Own the Whole Market",
    hook: "Instead of picking winning stocks, own a slice of hundreds of companies at once — for a fraction of the cost.",
    minutes: 4,
    body: [
      "An index fund is a fund that tracks a market index — for example, an index of 500 large U.S. companies. Buy one share of the fund and you own a small piece of every company in that index, all at once.",
      "That built-in diversification is the appeal. If one company stumbles, the other hundreds carry on. You don't need to research individual stocks, time the market, or guess which company wins next decade. You simply own the market and collect its overall growth over time.",
      "Index funds are also typically cheap. Because they follow a list rather than paying a team to pick stocks, their annual fees (expense ratios) are often a small fraction of actively managed funds. Fees sound tiny, but over decades they compound against you just like returns compound for you.",
      "Index funds are not risk-free — when the market falls, your fund falls with it. They're a long-term tool, best matched to goals many years away, and past performance never guarantees future results.",
    ],
    takeaway: "One fund, hundreds of companies, low fees. For most long-term investors, that's the whole strategy.",
    action: { label: "Explore how investing works", page: "invest" },
  },
];

export interface Solution {
  id: string;
  title: string;
  summary: string;
  steps: string[];
  cta: { label: string; page: Page };
}

export const SOLUTIONS: Solution[] = [
  {
    id: "budgeting",
    title: "Budgeting That Sticks",
    summary: "A simple spending plan you'll actually follow — no spreadsheet degree required.",
    steps: [
      "Track every dollar for one month to see where money really goes",
      "Sort spending into needs, wants, and savings/debt payoff",
      "Use the 50/30/20 split as a starting guide, then adjust to your life",
      "Automate bills and savings on payday so the plan runs itself",
      "Review for 15 minutes once a month and fix one leak at a time",
    ],
    cta: { label: "Learn the money basics", page: "learn" },
  },
  {
    id: "debt-payoff",
    title: "Debt Payoff Plan",
    summary: "Kill expensive debt in a deliberate order instead of paying minimums forever.",
    steps: [
      "List every debt with its balance, APR, and minimum payment",
      "Pay minimums on everything to protect your credit",
      "Aim every extra dollar at the highest-APR debt first (avalanche method)",
      "Keep payments fixed as balances fall — don't shrink with the minimum",
      "Redirect each freed-up payment to the next debt until you're clear",
    ],
    cta: { label: "Open the debt payoff calculator", page: "calculators" },
  },
  {
    id: "emergency-fund",
    title: "Emergency Fund",
    summary: "Cash buffer so a surprise expense never becomes credit card debt again.",
    steps: [
      "Add up one month of essential expenses",
      "Set a first milestone of $1,000, then build toward 3–6 months",
      "Open a separate high-yield savings account for the fund",
      "Automate a payday transfer, even if it's small",
      "Refill it first after any withdrawal",
    ],
    cta: { label: "Calculate your target", page: "calculators" },
  },
  {
    id: "credit-score",
    title: "Credit Score Builder",
    summary: "The habits that move your score: payments, utilization, and patience.",
    steps: [
      "Pay every bill on time — set autopay for at least the minimum",
      "Keep card balances under 30% of limits, ideally under 10%",
      "Pay before the statement closing date to lower reported utilization",
      "Avoid opening several new accounts in a short window",
      "Check your credit reports for errors and dispute mistakes",
    ],
    cta: { label: "Read the utilization lesson", page: "learn" },
  },
  {
    id: "retirement",
    title: "Retirement: 401(k) & Roth IRA",
    summary: "Capture the employer match first, then use tax-advantaged accounts in the right order.",
    steps: [
      "Contribute enough to your 401(k) to get the full employer match — it's part of your pay",
      "Pay down high-interest debt before investing beyond the match",
      "Consider a Roth IRA for tax-free growth and withdrawals in retirement",
      "Choose diversified, low-cost funds inside the account — the account alone isn't the investment",
      "Raise your contribution rate by 1% whenever your pay rises",
    ],
    cta: { label: "Run the retirement calculator", page: "calculators" },
  },
  {
    id: "tax-basics",
    title: "Tax Basics for Savers",
    summary: "Understand brackets, deductions, and account types well enough to stop overpaying.",
    steps: [
      "Know your marginal tax bracket — only income in that bracket is taxed at that rate",
      "Use pre-tax 401(k) contributions to lower taxable income today",
      "Use Roth accounts when today's tax rate looks lower than tomorrow's",
      "Keep records of contributions, especially for Roth IRAs and HSAs",
      "For anything complex, talk to a qualified tax professional",
    ],
    cta: { label: "Join the waitlist for planning tools", page: "waitlist" },
  },
];

export const FAQS = [
  {
    q: "Can I buy and sell shares on Dollar Rules Finance today?",
    a: "Not yet. We're building the audience and education platform first. Share trading will launch later, offered only through a licensed U.S. broker-dealer partner — we will never hold your money or execute trades without that license in place. Join the waitlist and we'll email you when access opens.",
  },
  {
    q: "Is this financial advice?",
    a: "No. Everything here — lessons, calculators, example portfolios — is general education, not personalized financial, tax, or investment advice. Your situation is unique; for decisions that matter, consider a licensed financial advisor or tax professional.",
  },
  {
    q: "Are the calculator results guaranteed?",
    a: "No. Calculators show hypothetical math based on the return you enter. Real markets rise and fall, returns are never guaranteed, and investing involves risk, including possible loss of principal. Use the tools to compare scenarios, not to predict the future.",
  },
  {
    q: "What will investing cost when it launches?",
    a: "Pricing will be set with our licensed partner and published clearly before launch — no hidden fees, no surprises. Waitlist members will hear the details first.",
  },
  {
    q: "Who is Dollar Rules Finance for?",
    a: "Americans who want plain-English money education: budgeting, debt payoff, credit, retirement, and beginner-friendly investing — the same topics as our Dollar Rules USA Shorts, in more depth.",
  },
  {
    q: "How do I stay updated?",
    a: "Join the waitlist with your email, and follow Dollar Rules USA on YouTube, Instagram, TikTok, and Facebook for daily money lessons.",
  },
  {
    q: "How does the referral rewards program work?",
    a: "When you join the waitlist you get a personal referral code. Share it with friends: each friend who joins with your code earns you 10 reward points. Reach 5, 25, or 100 referred friends to unlock Starter, Builder, or Ambassador tiers with free Premium months and early access at launch. It's single-level only — you earn for people you personally invite, never for their friends or anyone's investments.",
  },
  {
    q: "Is the referral program an income or investment opportunity?",
    a: "No. Referral rewards are non-cash launch perks (points, Premium months, badges, early access), not money, not commissions on investments or trading, and not guaranteed earnings. Joining is free, no purchase or investment is ever required, and fake or self-referrals earn nothing. Program terms can change; see the Referrals page for the full rules.",
  },
];

export const PORTFOLIOS = [
  {
    name: "Growth",
    goal: "Long horizon, building wealth over decades",
    mix: [
      { label: "U.S. stock index funds", pct: 70 },
      { label: "International stock funds", pct: 20 },
      { label: "Bond funds", pct: 10 },
    ],
    note: "Higher growth potential, bigger swings along the way. Suited to goals 10+ years out.",
  },
  {
    name: "Income",
    goal: "Steadier returns with regular dividends/interest",
    mix: [
      { label: "Dividend stock funds", pct: 40 },
      { label: "Bond funds", pct: 45 },
      { label: "Cash / money market", pct: 15 },
    ],
    note: "Aims for smoother ride and income, with lower long-term growth potential.",
  },
  {
    name: "Retirement Glide",
    goal: "Shifts safer as retirement gets closer",
    mix: [
      { label: "Stock index funds", pct: 55 },
      { label: "Bond funds", pct: 35 },
      { label: "Cash / money market", pct: 10 },
    ],
    note: "A middle path that gradually reduces risk as the goal date approaches.",
  },
];

export const SAMPLE_WATCHLIST = [
  { symbol: "SPY", name: "S&P 500 ETF (example)", price: 512.4, change: 0.62 },
  { symbol: "VOO", name: "Vanguard S&P 500 ETF (example)", price: 468.15, change: 0.58 },
  { symbol: "QQQ", name: "Nasdaq-100 ETF (example)", price: 438.9, change: -0.34 },
  { symbol: "AAPL", name: "Apple Inc. (example)", price: 214.32, change: 1.05 },
  { symbol: "MSFT", name: "Microsoft Corp. (example)", price: 428.6, change: 0.41 },
  { symbol: "BND", name: "Total Bond Market ETF (example)", price: 72.18, change: 0.08 },
];

export const INTEREST_LABELS: Record<string, string> = {
  trading: "Share trading",
  investing: "Investing",
  "debt-help": "Debt help",
  retirement: "Retirement",
  tax: "Tax help",
};
