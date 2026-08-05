"use client";

import { type FormEvent } from "react";

type Message = { kind: "error" | "info"; text: string } | null;

type Props = {
  value: string;
  onChange: (value: string) => void;
  onGuess: (value: string) => void;
  message: Message;
  matched: boolean;
};

export function GuessInput({ value, onChange, onGuess, message, matched }: Props) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    onGuess(value);
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type the next bordering country…"
          autoComplete="off"
          autoFocus
          className={`flex-1 rounded-lg border px-4 py-2.5 text-base outline-none transition-colors focus:ring-2 dark:bg-white/5 dark:text-white ${
            matched
              ? "border-emerald-500 bg-emerald-500/10 focus:border-emerald-500 focus:ring-emerald-500/30"
              : "border-black/15 bg-white focus:border-sky-500 focus:ring-sky-500/30 dark:border-white/15"
          }`}
        />
        <button
          type="submit"
          className="rounded-lg bg-sky-500 px-5 py-2.5 font-medium text-white transition hover:bg-sky-600 active:bg-sky-700"
        >
          Go
        </button>
      </form>
      <div className="mt-2 min-h-[1.5rem] text-sm">
        {message && (
          <p className={message.kind === "error" ? "text-rose-600 dark:text-rose-400" : "text-slate-600 dark:text-slate-300"}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
