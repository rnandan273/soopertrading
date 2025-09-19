export default function FAQsPage() {
  const faqs = [
    {
      q: "What is Sooper.Trading?",
      a: "Sooper.Trading is a paid service that generates high quality long / short signals for experienced stock traders. It is based on a proprietary advanced AI algorithm.",
    },
    {
      q: "So, is it yet another stock tip service?",
      a: "No, we don't offer stock tips. We are a trade signal service built on our own AI algo. The performance of our algo is presented on our home page for anyone to try out and check for themselves.",
    },
    {
      q: "So, if your algo is so accurate, why are you sharing this with others rather than trading on this yourself?",
      a: "Actually, to be frank, nothing prevents us to do that, and we may well choose that option at some point. But for now, we find this a simpler way of monetizing our IP rather than pitching to investors and convincing them to trust us with managing their monies.",
    },
    {
      q: "What is your membership fees?",
      a: "Currently, it is $100 p.m. for the first 500 members. This is likely to go up for the next 500.",
    },
    {
      q: "How many members do you plan to accept?",
      a: "We plan to have a total 5000 members (tiered at 500 members at a particular membership fee point).",
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Frequently Asked Questions</h1>
      <p className="mt-3 text-muted-foreground">Answers to common questions about our stock research and membership.</p>

      <div className="mt-10 divide-y rounded-lg border">
        {faqs.map((f, i) => (
          <details key={i} className="group p-6">
            <summary className="flex cursor-pointer items-center justify-between font-medium">
              <span>{f.q}</span>
              <span className="text-muted-foreground group-open:hidden">➕</span>
              <span className="text-muted-foreground hidden group-open:inline">➖</span>
            </summary>
            <p className="mt-3 text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 text-center">
        <a href="/plans" className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-5 py-2.5 font-medium">
          See Plans
        </a>
      </div>
    </main>
  );
}