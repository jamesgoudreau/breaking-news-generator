import { BreakingNewsGenerator } from "@/components/BreakingNewsGenerator";
import { NewsTicker } from "@/components/NewsTicker";

export default function HomePage() {
  return (
    <main className="broadcast-grid relative flex min-h-screen flex-col justify-center">
      <BreakingNewsGenerator />
      <NewsTicker />
    </main>
  );
}
