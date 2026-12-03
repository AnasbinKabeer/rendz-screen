
"use client";

import React from "react";
import OnlineTimer from "./OnlineTimer";
import OnlineController from "./OnlineController";

export default function TimerDisplay() {
  return (
    <main className="w-full max-w-[800px] min-h-[200px] mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-blue-900">

      {/* Timer display */}

      <section className="min-w-0 min-h-[180px] rounded-xl border border-gray-800 bg-white p-5 flex flex-col">
        <div className="h-6 flex items-center justify-center">
          <p className="text-sm font-medium text-gray-500">
            Timer
          </p>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center">
          <OnlineTimer />
        </div>
      </section>

      {/* Timer controls */}
      <section className="min-w-0 min-h-[180px] rounded-xl border border-gray-800 bg-white p-5 flex flex-col shadow-sm">
        <div className="h-6 flex items-center justify-center">
          <p className="text-sm font-medium text-gray-500">
            Timer Controller
          </p>
        </div>

        <div className="flex flex-1 flex-col justify-center">
          <OnlineController />
        </div>
      </section>

    </main>
  );
}
