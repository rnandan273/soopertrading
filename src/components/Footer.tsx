export default function Footer() {
  return (
    <footer className="border-t mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-semibold text-lg">
            <span className="inline-block h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center">S</span>
            <span>Sooper.Trading</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Research-backed stock advisory and timely trade ideas to help you navigate markets with confidence.
          </p>
        </div>
        <div>
          <h4 className="font-semibold">Company</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a className="hover:underline" href="/">Home</a></li>
            <li><a className="hover:underline" href="/faqs">FAQs</a></li>
            <li><a className="hover:underline" href="/membership">Membership</a></li>
            <li><a className="hover:underline" href="/plans">Plans</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>Email: support@sooper.trading</li>
            <li>Phone: +1 (555) 123-4567</li>
            <li>Hours: Mon–Fri, 9am–6pm</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold">Legal</h4>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Disclaimer: Sooper.Trading is not a broker-dealer or investment advisor. All content is for educational purposes only and is not financial advice. Past performance does not guarantee future results. You are responsible for your own trading decisions.
          </p>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Sooper.Trading. All rights reserved.
      </div>
    </footer>
  );
}