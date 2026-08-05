"use client";

import { useMemo, useState } from "react";
import { useGame } from "@/hooks/useGame";
import { byCca3, movesFrom } from "@/lib/countries";
import { resolveGuess } from "@/lib/matching";
import { GameHeader } from "@/components/GameHeader";
import { GuessInput } from "@/components/GuessInput";
import { StartScreen } from "@/components/StartScreen";
import { EndScreen } from "@/components/EndScreen";
import { WorldMap } from "@/components/WorldMap";

export default function Home() {
  const { status, start, target, path, message, elapsedMs, startGame, submitGuess, giveUp } =
    useGame();
  const [guessInput, setGuessInput] = useState("");

  const previewCca3 = useMemo(() => {
    if (status !== "playing" || !guessInput.trim() || path.length === 0) return null;
    const result = resolveGuess(guessInput);
    if (result.type !== "ok") return null;

    const current = byCca3.get(path[path.length - 1]);
    if (!current || result.country.cca3 === current.cca3) return null;

    // Only preview guesses that would actually be accepted — otherwise typing
    // any recognized country name turns the map into a free lookup tool.
    return movesFrom(current).includes(result.country.cca3) ? result.country.cca3 : null;
  }, [status, guessInput, path]);

  function handleStart() {
    setGuessInput("");
    startGame();
  }

  function handleGuess(value: string) {
    submitGuess(value);
    setGuessInput("");
  }

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6">
        <h1 className="text-center text-2xl font-bold tracking-tight sm:text-left">
          SpeedCountry
        </h1>

        {status === "idle" && <StartScreen onStart={handleStart} />}

        {status !== "idle" && start && target && (
          <>
            <GameHeader
              start={start}
              target={target}
              elapsedMs={elapsedMs}
              hops={path.length - 1}
              running={status === "playing"}
              onGiveUp={giveUp}
            />

            {status === "playing" ? (
              <GuessInput
                value={guessInput}
                onChange={setGuessInput}
                onGuess={handleGuess}
                message={message}
                matched={previewCca3 !== null}
              />
            ) : (
              <EndScreen
                won={status === "won"}
                target={target}
                path={path}
                elapsedMs={elapsedMs}
                onPlayAgain={handleStart}
              />
            )}

            <WorldMap
              path={path}
              startCca3={start.cca3}
              targetCca3={target.cca3}
              revealAll={status !== "playing"}
              previewCca3={previewCca3}
            />
          </>
        )}
      </main>
    </div>
  );
}
