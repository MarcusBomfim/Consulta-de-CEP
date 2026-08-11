"use client";

import { useEffect, useState } from "react";
import type { CepAddress } from "../types/cep";

const STORAGE_KEY = "consulta-cep:history";
const HISTORY_LIMIT = 5;

export function useCepHistory() {
  const [history, setHistory] = useState<CepAddress[]>([]);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) setHistory(JSON.parse(stored) as CepAddress[]);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }, 0);

    return () => window.clearTimeout(hydrationTimer);
  }, []);

  const addToHistory = (address: CepAddress) => {
    setHistory((current) => {
      const next = [address, ...current.filter((item) => item.cep !== address.cep)].slice(0, HISTORY_LIMIT);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const clearHistory = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  };

  return { history, addToHistory, clearHistory };
}
