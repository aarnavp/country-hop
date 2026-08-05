"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import { byCca3, movesFrom } from "@/lib/countries";
import { pickRandomPair } from "@/lib/graph";
import { resolveGuess } from "@/lib/matching";

export type GameStatus = "idle" | "playing" | "won" | "gaveup";

type Message = { kind: "error" | "info"; text: string } | null;

type GameState = {
  status: GameStatus;
  start: string | null;
  target: string | null;
  path: string[];
  message: Message;
  startedAt: number | null;
  endedAt: number | null;
};

type Action =
  | { type: "start"; start: string; target: string }
  | { type: "move"; cca3: string }
  | { type: "invalid"; message: string }
  | { type: "giveUp" }
  | { type: "clearMessage" };

const initialState: GameState = {
  status: "idle",
  start: null,
  target: null,
  path: [],
  message: null,
  startedAt: null,
  endedAt: null,
};

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "start":
      return {
        status: "playing",
        start: action.start,
        target: action.target,
        path: [action.start],
        message: null,
        startedAt: Date.now(),
        endedAt: null,
      };
    case "move": {
      const path = [...state.path, action.cca3];
      const won = action.cca3 === state.target;
      return {
        ...state,
        path,
        status: won ? "won" : "playing",
        endedAt: won ? Date.now() : state.endedAt,
        message: null,
      };
    }
    case "invalid":
      return { ...state, message: { kind: "error", text: action.message } };
    case "giveUp":
      return { ...state, status: "gaveup", endedAt: Date.now(), message: null };
    case "clearMessage":
      return { ...state, message: null };
    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (state.status !== "playing") return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [state.status]);

  const startGame = useCallback(() => {
    const { start, target } = pickRandomPair();
    dispatch({ type: "start", start, target });
  }, []);

  const submitGuess = useCallback(
    (input: string) => {
      if (state.status !== "playing") return;
      const trimmed = input.trim();
      if (!trimmed) return;

      const currentCca3 = state.path[state.path.length - 1];
      const current = byCca3.get(currentCca3)!;

      const result = resolveGuess(trimmed);
      if (result.type === "not-found") {
        dispatch({ type: "invalid", message: `"${trimmed}" isn't a country I recognize.` });
        return;
      }
      if (result.type === "ambiguous") {
        dispatch({
          type: "invalid",
          message: `Did you mean ${result.matches.map((m) => m.name).join(" or ")}? Be more specific.`,
        });
        return;
      }

      const guessed = result.country;
      if (guessed.cca3 === current.cca3) {
        dispatch({ type: "invalid", message: `You're already in ${current.name}.` });
        return;
      }

      const allowed = movesFrom(current);
      if (!allowed.includes(guessed.cca3)) {
        dispatch({
          type: "invalid",
          message: `${guessed.name} isn't reachable from ${current.name}.`,
        });
        return;
      }

      dispatch({ type: "move", cca3: guessed.cca3 });
    },
    [state.status, state.path]
  );

  const giveUp = useCallback(() => {
    if (state.status !== "playing") return;
    dispatch({ type: "giveUp" });
  }, [state.status]);

  const clearMessage = useCallback(() => dispatch({ type: "clearMessage" }), []);

  const endedAt = state.status === "playing" ? now : state.endedAt;
  const elapsedMs = state.startedAt && endedAt ? endedAt - state.startedAt : 0;

  return {
    status: state.status,
    start: state.start ? byCca3.get(state.start)! : null,
    target: state.target ? byCca3.get(state.target)! : null,
    path: state.path,
    message: state.message,
    elapsedMs,
    startGame,
    submitGuess,
    giveUp,
    clearMessage,
  };
}
