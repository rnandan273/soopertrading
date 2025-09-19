"use client";

import React from "react";
import { StockHistoryStats, type HistoryRowRaw } from "@/components/stock-history-stats";

interface HistoryHydratorProps {
  symbol: string;
  serverRows: HistoryRowRaw[];
}

export const HistoryHydrator: React.FC<HistoryHydratorProps> = ({ symbol, serverRows }) => {
  const [rows, setRows] = React.useState<HistoryRowRaw[]>(serverRows || []);

  React.useEffect(() => {
    try {
      const key = `details_cache_${symbol.toUpperCase()}`;
      const cached = sessionStorage.getItem(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setRows(parsed);
        }
        sessionStorage.removeItem(key);
      }
    } catch (_) {
      // ignore cache errors
    }
  }, [symbol]);

  return <StockHistoryStats stockName={symbol} rows={rows} />;
};