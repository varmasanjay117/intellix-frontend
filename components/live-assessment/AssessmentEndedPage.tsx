"use client";

import { CalendarX, Clock } from "lucide-react";

interface Props {
  title: string;
  endTime?: string | null;
  windowStatus: "ENDED" | "NOT_STARTED";
}

export function AssessmentEndedPage({ title, endTime, windowStatus }: Props) {
  const formatted = endTime
    ? new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(endTime))
    : null;

  const isEnded = windowStatus === "ENDED";

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fa]">
      {/* Navbar */}
      <header className="flex h-16 items-center border-b border-slate-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
            <span className="text-sm font-bold text-white">I</span>
          </div>
          <span className="text-base font-semibold text-slate-900">Intellix</span>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="mb-6 flex justify-center">
            <div
              className={`flex h-20 w-20 items-center justify-center rounded-full ${
                isEnded ? "bg-red-50" : "bg-amber-50"
              }`}
            >
              {isEnded ? (
                <CalendarX className="h-10 w-10 text-red-400" />
              ) : (
                <Clock className="h-10 w-10 text-amber-400" />
              )}
            </div>
          </div>

          <h1 className="mb-2 text-2xl font-bold text-slate-900">{title}</h1>

          {isEnded ? (
            <>
              <p className="mb-1 text-base font-semibold text-red-600">
                This assessment has ended
              </p>
              {formatted && (
                <p className="text-sm text-slate-500">Closed on {formatted}</p>
              )}
            </>
          ) : (
            <>
              <p className="mb-1 text-base font-semibold text-amber-600">
                Assessment not started yet
              </p>
              {formatted && (
                <p className="text-sm text-slate-500">Opens on {formatted}</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
