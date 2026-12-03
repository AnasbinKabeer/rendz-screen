"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { useProgrameContext } from "@/context/programContext";

const defaults = { eventName: "Rendezvous 26", useDemoData: true, showRank: true, showCampus: true };

export default function SettingsNotification() {
  const { appSettings, setAppSettings, selectedDeviceId, timeId } = useProgrameContext();

  const resetSettings = () => {
    setAppSettings(defaults);
    localStorage.removeItem("rendz-screen-settings");
  };

  return (
    <div className="flex min-h-full flex-col gap-4 p-3">
      <section className="rounded-xl border border-zinc-200 bg-white p-4 text-gray-800">
        <h2 className="text-center text-sm font-medium text-zinc-500">Current Setup</h2>
        <dl className="mt-4 space-y-3 text-xs">
          <div className="flex justify-between gap-2"><dt className="text-gray-500">Data</dt><dd className="font-medium">{appSettings.useDemoData ? "Demo mode" : "Live API"}</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-gray-500">Rank display</dt><dd className="font-medium">{appSettings.showRank ? "On" : "Off"}</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-gray-500">Campus display</dt><dd className="font-medium">{appSettings.showCampus ? "On" : "Off"}</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-gray-500">Microphone</dt><dd className="max-w-32 truncate font-medium">{selectedDeviceId ? "Selected device" : "System default"}</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-gray-500">Timer preset</dt><dd className="font-medium">{Number(timeId) + 1}</dd></div>
        </dl>
      </section>

      <section className="mt-auto rounded-xl border border-zinc-200 bg-white p-4">
        <p className="text-xs leading-relaxed text-gray-500">Settings are saved on this device and apply across the operator screens.</p>
        <button type="button" onClick={resetSettings} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
          <RotateCcw size={14} /> Reset preferences
        </button>
      </section>
    </div>
  );
}
