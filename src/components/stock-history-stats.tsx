"use client";

import React from "react";

export interface HistoryRowRaw {
  [key: string]: any; // raw row from DB with flexible keys
}

interface StockHistoryStatsProps {
  stockName: string;
  rows: HistoryRowRaw[];
}

export const StockHistoryStats: React.FC<StockHistoryStatsProps> = ({ stockName, rows }) => {
  const normalize = (row: HistoryRowRaw) => {
    const entryTime = row.entry_time ?? row.date ?? row.timestamp ?? "-";
    const signalType = row.signal_type ?? row.signal ?? "-";
    const entryPrice = row.entry_price ?? row.price ?? "-";
    const accuracy = row.signal_accuracy ?? row.accurate ?? "-";
    const maxGain = row.max_gain_percent ?? row.max_gain ?? null;
    const maxLoss = row.max_loss_percent ?? row.max_loss ?? null;

    const fmtPct = (v: any) =>
      typeof v === "number" && isFinite(v) ? `${v.toFixed(2)}%` : typeof v === "string" ? v : "-";
    const fmtPrice = (v: any) =>
      typeof v === "number" && isFinite(v) ? `$${v.toFixed(2)}` : typeof v === "string" ? v : "-";

    return {
      entryTime: String(entryTime),
      signalType: String(signalType),
      entryPrice: fmtPrice(entryPrice),
      accuracy: String(accuracy),
      maxGain: fmtPct(maxGain),
      maxLoss: fmtPct(maxLoss),
    };
  };

  return (
    <div className="mb-5 rounded-lg border border-sky-100 bg-white">
      <h3 className="px-4 pt-5 text-center text-xl font-semibold sm:text-2xl">{`Signal History for ${stockName}`}</h3>
      <div className="px-4 pb-5 pt-4">
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse text-sm">
            <thead className="bg-sky-100">
              <tr>
                <th className="px-3 py-2 text-center font-medium">Date</th>
                <th className="px-3 py-2 text-center font-medium">Signal Type</th>
                <th className="px-3 py-2 text-center font-medium">Stock Price at Signal</th>
                <th className="px-3 py-2 text-center font-medium">Accurate / Inaccurate</th>
                <th className="px-3 py-2 text-center font-medium">Max gain over 24 hrs</th>
                <th className="px-3 py-2 text-center font-medium">Max loss over 24 hrs</th>
              </tr>
            </thead>
            <tbody>
              {rows?.length ? (
                rows.map((raw, idx) => {
                  const r = normalize(raw);
                  return (
                    <tr key={`${r.entryTime}-${idx}`} className={idx % 2 === 1 ? "bg-sky-50" : undefined}>
                      <td className="px-3 py-2 text-center whitespace-nowrap">{r.entryTime}</td>
                      <td className="px-3 py-2 text-center whitespace-nowrap">{r.signalType}</td>
                      <td className="px-3 py-2 text-center">{r.entryPrice}</td>
                      <td className="px-3 py-2 text-center">{r.accuracy}</td>
                      <td className="px-3 py-2 text-center text-green-600">{r.maxGain}</td>
                      <td className="px-3 py-2 text-center text-red-600">{r.maxLoss}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">No history available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};