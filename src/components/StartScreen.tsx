type Props = {
  onStart: () => void;
};

export function StartScreen({ onStart }: Props) {
  return (
    <div className="flex flex-col items-center gap-6 rounded-xl border border-black/10 bg-black/[0.02] px-8 py-16 text-center dark:border-white/10 dark:bg-white/[0.03]">
      <h1 className="text-4xl font-bold tracking-tight">SpeedCountry</h1>
      <p className="max-w-md text-black/70 dark:text-white/70">
        You&apos;ll get a start country and a target country. Type bordering
        countries one hop at a time to make your way there — as fast as you
        can. Islands can only jump to their nearest country; every other
        country can also jump to its nearest island. The map only reveals
        what you&apos;ve actually visited.
      </p>
      <button
        onClick={onStart}
        className="rounded-lg bg-sky-500 px-8 py-3 text-lg font-semibold text-white transition hover:bg-sky-600 active:bg-sky-700"
      >
        Start Game
      </button>
    </div>
  );
}
