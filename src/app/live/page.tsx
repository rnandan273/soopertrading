import { LiveRecommendations } from "@/components/live/LiveRecommendations";

export default function LivePage() {
  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold">Live Recommendations</h1>
      </div>
      <div className="mt-6">
        <LiveRecommendations />
      </div>
    </main>
  );
}