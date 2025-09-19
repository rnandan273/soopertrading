"use client";

import React from "react";

export interface SignalRow {
  d_value_range: string;
  accurate_events: number;
  total_events: number;
  accuracy_percentage: number; // 0-100
  avg_max_gain?: number | null; // percent value
  avg_return?: number | null; // fallback when avg_max_gain is 0
  avg_max_loss?: number | null; // percent value
}

interface StockSignalStatsProps {
  stockName: string;
  tableData: SignalRow[];
  onViewDetails?: (stockName: string) => void;
  hideViewButton?: boolean;
}

export const StockSignalStats: React.FC<StockSignalStatsProps> = ({
  stockName,
  tableData,
  onViewDetails,
  hideViewButton,
}) => {
  const formatPct = (val: number | null | undefined) =>
    typeof val === "number" && isFinite(val) ? `${val.toFixed(2)}%` : "-";

  return (
    <div className="mb-5 rounded-lg border border-sky-100 bg-white">
      <h3 className="px-4 pt-5 text-center text-xl font-semibold sm:text-2xl">
        {`Signal Stats for ${stockName}`}
      </h3>

      <div className="px-4 pb-5 pt-4">
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-sky-100 text-sm">
                <th className="px-3 py-2 text-center font-medium">Signal Category</th>
                <th className="px-3 py-2 text-center font-medium">Accurate Signals Generated</th>
                <th className="px-3 py-2 text-center font-medium">Total Number of Signals</th>
                <th className="px-3 py-2 text-center font-medium">Accuracy (%)</th>
                <th className="px-3 py-2 text-center font-medium">Average Max Gain (%)</th>
                <th className="px-3 py-2 text-center font-medium">Average Max Loss (%)</th>
              </tr>
            </thead>
            <tbody>
              {tableData?.length ? (
                tableData.map((row, idx) => {
                  // Mirror Clojure logic: show avg_return if avg_max_gain === 0
                  const gainValue =
                    (row.avg_max_gain ?? 0) === 0
                      ? row.avg_return ?? row.avg_max_gain ?? null
                      : row.avg_max_gain ?? row.avg_return ?? null;

                    return (
                      <tr
                        key={`${row.d_value_range}-${idx}`}
                        className={idx % 2 === 1 ? "bg-sky-50" : undefined}
                      >
                        <td className="px-3 py-2 text-center whitespace-nowrap">{row.d_value_range}</td>
                        <td className="px-3 py-2 text-center">{row.accurate_events}</td>
                        <td className="px-3 py-2 text-center">{row.total_events}</td>
                        <td className="px-3 py-2 text-center">{formatPct(row.accuracy_percentage)}</td>
                        <td className="px-3 py-2 text-center text-green-600">{formatPct(gainValue as number | null)}</td>
                        <td className="px-3 py-2 text-center text-red-600">{formatPct(row.avg_max_loss ?? null)}</td>
                      </tr>
                    );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                    No data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!hideViewButton && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => onViewDetails?.(stockName.trim())}
              className="inline-flex items-center justify-center rounded-md border border-sky-300 bg-sky-200 text-primary px-5 py-2.5 font-medium transition-colors hover:bg-sky-300"
            >
              View detailed history
            </button>
          </div>
        )}
      </div>
    </div>
  );
};