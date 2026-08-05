import type { CountryNode } from "@/lib/types";
import { formatTime } from "@/lib/format";

type Props = {
  start: CountryNode;
  target: CountryNode;
  elapsedMs: number;
  hops: number;
  running: boolean;
  onGiveUp: () => void;
};

export function GameHeader({ start, target, elapsedMs, hops, running, onGiveUp }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-black/10 bg-black/[0.02] px-5 py-4 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex items-center gap-3 text-sm sm:text-base">
        <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-400">
          {start.name}
        </span>
        <span className="text-black/40 dark:text-white/40">→</span>
        <span className="rounded-md bg-rose-500/15 px-2.5 py-1 font-semibold text-rose-700 dark:text-rose-400">
          {target.name}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="font-mono text-2xl font-bold tabular-nums">{formatTime(elapsedMs)}</div>
          <div className="text-xs text-black/50 dark:text-white/50">{hops} hop{hops === 1 ? "" : "s"}</div>
        </div>
        {running && (
          <button
            onClick={onGiveUp}
            className="rounded-lg border border-black/15 px-3 py-2 text-sm font-medium text-black/70 transition hover:bg-black/5 dark:border-white/15 dark:text-white/70 dark:hover:bg-white/10"
          >
            Give up
          </button>
        )}
      </div>
    </div>
  );
}
