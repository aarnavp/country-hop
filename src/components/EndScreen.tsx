import type { CountryNode } from "@/lib/types";
import { formatTime } from "@/lib/format";
import { byCca3 } from "@/lib/countries";

type Props = {
  won: boolean;
  target: CountryNode;
  path: string[];
  elapsedMs: number;
  onPlayAgain: () => void;
};

export function EndScreen({ won, target, path, elapsedMs, onPlayAgain }: Props) {
  const names = path.map((cca3) => byCca3.get(cca3)?.name ?? cca3);
  const hops = path.length - 1;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-black/10 bg-black/[0.02] px-6 py-6 dark:border-white/10 dark:bg-white/[0.03]">
      <div>
        <h2 className="text-2xl font-bold">
          {won ? "You made it! 🎉" : "Gave up"}
        </h2>
        <p className="mt-1 text-black/60 dark:text-white/60">
          {won
            ? `Reached ${target.name} in ${formatTime(elapsedMs)} across ${hops} hop${hops === 1 ? "" : "s"}.`
            : `The target was ${target.name}. Here's the full map and the route you took.`}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-black/70 dark:text-white/70">
        {names.join(" → ")}
      </p>
      <button
        onClick={onPlayAgain}
        className="self-start rounded-lg bg-sky-500 px-6 py-2.5 font-semibold text-white transition hover:bg-sky-600 active:bg-sky-700"
      >
        Play again
      </button>
    </div>
  );
}
