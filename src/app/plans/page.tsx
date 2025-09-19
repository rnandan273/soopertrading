import { PlanSubscribeButton } from "@/components/membership/plan-subscribe-button";

export default function PlansPage() {
  const tiers = [
    {
      name: "Free",
      price: "$0/mo",
      highlight: "Try essentials at no cost",
      features: ["Weekly update", "Basic insights"],
      cta: "Start Free",
      // planId intentionally matches backend id
      planId: "free",
    },
    {
      name: "Crypto",
      price: "$69/mo", 
      highlight: "Signals for major cryptocurrencies",
      features: ["BTC/ETH coverage", "Weekly ideas", "Entry & risk levels", "Weekly outlook"],
      cta: "Start Crypto",
      planId: "starter",
    },
    {
      name: "Stocks",
      price: "$69/mo",
      highlight: "Best for active stock traders",
      features: ["Daily notes", "Daily ideas", "Targets & updates", "Priority support"],
      cta: "Go Stocks",
      popular: true,
      planId: "pro",
    },
    {
      name: "Stocks and Crypto",
      price: "$99/mo",
      highlight: "Complete coverage for stocks and crypto",
      features: ["All Stocks features", "Intraday levels", "Deep-dive reports", "Office hours", "Crypto coverage"],
      cta: "Join Stocks & Crypto",
      planId: "elite",
    },
  ];

  const featureRows = [
    { label: "Weekly updates", Free: "✔", Starter: "✔", Pro: "✔", Elite: "✔" },
    { label: "Entry/Stop/Targets", Free: "—", Starter: "✔", Pro: "✔", Elite: "✔" },
    { label: "Daily market notes", Free: "—", Starter: "—", Pro: "✔", Elite: "✔" },
    { label: "Intraday levels", Free: "—", Starter: "—", Pro: "—", Elite: "✔" },
    { label: "Priority support", Free: "—", Starter: "—", Pro: "✔", Elite: "✔" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Plans</h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Choose a plan that fits your trading style. Upgrade or cancel anytime.
      </p>

      <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t) => (
          <div key={t.name} className={`${"rounded-xl border p-6"} ${t.popular ? 'ring-2 ring-primary' : ''}`}>
            <div className="flex items-baseline justify-between">
              <h3 className="text-xl font-semibold">{t.name}</h3>
              {t.popular && (
                <span className="rounded-full bg-primary/10 text-primary px-2 py-1 text-xs font-medium">Most popular</span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{t.highlight}</p>
            <div className="mt-4 text-3xl font-bold">{t.price}</div>
            <ul className="mt-4 space-y-2 text-sm">
              {t.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span>✔</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <PlanSubscribeButton
              planId={t.planId}
              label={t.cta}
              className="mt-6"
            />
          </div>
        ))}
      </section>

      <section className="mt-12 overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-secondary">
            <tr>
              <th className="text-left p-3 font-semibold">Features</th>
              <th className="text-left p-3">Free</th>
              <th className="text-left p-3">Crypto</th>
              <th className="text-left p-3">Stocks</th>
              <th className="text-left p-3">Stocks and Crypto</th>
            </tr>
          </thead>
          <tbody>
            {featureRows.map((row) => (
              <tr key={row.label} className="border-t">
                <td className="p-3 font-medium">{row.label}</td>
                <td className="p-3">{row.Free}</td>
                <td className="p-3">{row.Starter}</td>
                <td className="p-3">{row.Pro}</td>
                <td className="p-3">{row.Elite}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="subscribe" className="mt-12 rounded-xl border p-6 text-center">
        <h2 className="text-2xl font-semibold">Ready to subscribe?</h2>
        <p className="mt-2 text-muted-foreground">Secure checkout coming soon. For now, contact support@sooper.trading to activate your plan.</p>
        <a href="mailto:support@sooper.trading" className="mt-4 inline-flex rounded-md bg-primary text-primary-foreground px-5 py-2.5 font-medium">Contact Support</a>
      </section>
    </main>
  );
}