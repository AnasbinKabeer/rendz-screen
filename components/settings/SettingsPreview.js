"use client";

import React, { useCallback, useEffect, useState } from "react";
import { set, ref } from "firebase/database";
import { db } from "@/firerbase/firebase";
import { useProgrameContext } from "@/context/programContext";
import { TimerData } from "@/components/reporting/TimerDisplay/timer-data";
import { Settings, Code, Info, Monitor, Presentation, Mic, Timer } from "lucide-react";

const settingsSections = {
  "01": { title: "General Settings", description: "Set the event name used throughout the operator and audience screens.", Icon: Settings },
  "02": { title: "API Configuration", description: "Choose demo or live data and check the API connection.", Icon: Code },
  "03": { title: "About Rendz Screen", description: "Application and runtime information.", Icon: Info },
  "04": { title: "Monitor Settings", description: "Open or close the audience display window.", Icon: Monitor },
  "05": { title: "PreScreen Settings", description: "Control which winner details appear on the audience screen.", Icon: Presentation },
  "06": { title: "Audio Recorder", description: "Choose and check the microphone used for recordings.", Icon: Mic },
  "07": { title: "Timer Settings", description: "Choose the default timer preset used by the timer controls.", Icon: Timer },
};

const fieldClass = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";
const buttonClass = "rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50";

function Toggle({ label, checked, onChange, description }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4">
      <span>
        <span className="block text-sm font-medium text-gray-800">{label}</span>
        {description && <span className="mt-1 block text-xs text-gray-500">{description}</span>}
      </span>
      <input type="checkbox" className="h-5 w-5 accent-violet-700" checked={checked} onChange={onChange} />
    </label>
  );
}

export default function SettingsPreview({ activeSection = "01" }) {
  const section = settingsSections[activeSection] || settingsSections["01"];
  const Icon = section.Icon;
  const {
    appSettings,
    setAppSettings,
    selectedDeviceId,
    setSelectedDeviceId,
    timeId,
    setTimeId,
    time,
    setTime,
    isRunning,
  } = useProgrameContext();

  const [apiState, setApiState] = useState({ status: "idle", message: "Not checked yet." });
  const [devices, setDevices] = useState([]);
  const [micStatus, setMicStatus] = useState("");
  const [timerStatus, setTimerStatus] = useState("");

  const updateSettings = (updates) => {
    setAppSettings((current) => ({ ...current, ...updates }));
  };

  const checkApi = useCallback(async () => {
    setApiState({ status: "checking", message: "Checking the API through this app…" });
    try {
      const response = await fetch("/api/backend/programs/action.php?action=pagination&page=1&limit=1", {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`API returned HTTP ${response.status}.`);
      const result = await response.json();
      if (!Array.isArray(result?.data)) throw new Error("The API responded, but its data format was unexpected.");
      setApiState({ status: "success", message: `Connected. ${result.data.length ? "Program data received." : "API responded with no programs."}` });
    } catch (error) {
      setApiState({ status: "error", message: error.message || "Could not reach the API." });
    }
  }, []);

  const loadMicrophones = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setMicStatus("Microphone selection is unavailable in this browser.");
      return;
    }
    const allDevices = await navigator.mediaDevices.enumerateDevices();
    setDevices(allDevices.filter((device) => device.kind === "audioinput"));
  }, []);

  useEffect(() => {
    if (activeSection === "06") loadMicrophones().catch(() => setMicStatus("Could not list microphone devices."));
  }, [activeSection, loadMicrophones]);

  const requestMicAccess = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      await loadMicrophones();
      setMicStatus("Microphone access is working.");
    } catch (error) {
      setMicStatus(error.name === "NotAllowedError" ? "Microphone access was denied." : "Could not access the microphone.");
    }
  };

  const openAudience = () => {
    if (window.electron?.send) {
      window.electron.send("open-audience-display");
      return;
    }
    window.open("/preview", "rendz-audience-preview", "popup,width=1280,height=720");
  };

  const closeAudience = () => {
    if (window.electron?.send) window.electron.send("close-audience-display");
    else setMicStatus("Close the audience preview tab or window to dismiss it.");
  };

  const selectTimer = async (value) => {
    const presetId = Number(value);
    setTimeId(presetId);
    setTimerStatus("");
    if (!isRunning) setTime(0);
    try {
      await set(ref(db, "timer/timeId"), presetId);
      if (!isRunning) await set(ref(db, "timer/time"), 0);
      setTimerStatus("Timer preset saved and synced.");
    } catch {
      setTimerStatus("Preset selected locally. Firebase sync failed; check the timer connection.");
    }
  };

  const previewTestResult = () => {
    const payload = {
      result: { rank: "1", student: "Demo Winner", campus: "Main Campus" },
      programName: { order: 1, name: "Demo Performance", category: "Junior" },
      displaySettings: appSettings,
    };
    if (window.electron?.send) window.electron.send("update-data", payload);
    else window.open("/preview", "rendz-audience-preview", "popup,width=1280,height=720");
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-white p-6 sm:p-8">
      <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon size={24} /></div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
          <p className="mt-1 text-sm text-gray-500">{section.description}</p>
        </div>
      </div>

      <div className="mt-6 max-w-2xl space-y-4">
        {activeSection === "01" && (
          <div className="rounded-xl border border-gray-200 p-5">
            <label htmlFor="event-name" className="text-sm font-medium text-gray-800">Event name</label>
            <input id="event-name" className={fieldClass} value={appSettings.eventName} onChange={(event) => updateSettings({ eventName: event.target.value })} maxLength={60} />
            <p className="mt-2 text-xs text-gray-500">This name is saved on this device and used in the app header.</p>
          </div>
        )}

        {activeSection === "02" && (
          <>
            <Toggle label="Use demo data" description="Use built-in sample programs and winners for testing." checked={appSettings.useDemoData} onChange={(event) => updateSettings({ useDemoData: event.target.checked })} />
            <div className="rounded-xl border border-gray-200 p-5">
              <p className="text-sm font-medium text-gray-800">API route</p>
              <code className="mt-2 block rounded-md bg-gray-50 p-3 text-xs text-gray-700">/api/backend → configured PHP API</code>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" className={buttonClass} onClick={checkApi} disabled={apiState.status === "checking"}>{apiState.status === "checking" ? "Checking…" : "Test API connection"}</button>
                <span aria-live="polite" className={`text-sm ${apiState.status === "error" ? "text-red-600" : apiState.status === "success" ? "text-green-700" : "text-gray-500"}`}>{apiState.message}</span>
              </div>
            </div>
          </>
        )}

        {activeSection === "03" && (
          <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 px-5">
            <div className="flex justify-between py-4 text-sm"><span className="text-gray-500">Application</span><span className="font-medium text-gray-800">Rendz Screen</span></div>
            <div className="flex justify-between py-4 text-sm"><span className="text-gray-500">Version</span><span className="font-medium text-gray-800">0.1.0</span></div>
            <div className="flex justify-between py-4 text-sm"><span className="text-gray-500">Runtime</span><span className="font-medium text-gray-800">{window.electron ? "Electron desktop" : "Web browser"}</span></div>
            <div className="flex justify-between py-4 text-sm"><span className="text-gray-500">Data mode</span><span className="font-medium text-gray-800">{appSettings.useDemoData ? "Demo" : "Live API"}</span></div>
          </div>
        )}

        {activeSection === "04" && (
          <div className="rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-600">{window.electron ? "Open the audience preview on the display selected by the desktop app." : `Current browser viewport: ${window.screen.width} × ${window.screen.height}`}</p>
            <div className="mt-4 flex gap-3">
              <button type="button" className={buttonClass} onClick={openAudience}>Open audience display</button>
              <button type="button" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={closeAudience}>Close display</button>
            </div>
          </div>
        )}

        {activeSection === "05" && (
          <>
            <Toggle label="Show winner rank" description="Display the place number on the audience screen." checked={appSettings.showRank} onChange={(event) => updateSettings({ showRank: event.target.checked })} />
            <Toggle label="Show campus name" description="Display the winner’s campus under their name." checked={appSettings.showCampus} onChange={(event) => updateSettings({ showCampus: event.target.checked })} />
            <button type="button" className={buttonClass} onClick={previewTestResult}>Send a demo result to audience display</button>
          </>
        )}

        {activeSection === "06" && (
          <div className="rounded-xl border border-gray-200 p-5">
            <label htmlFor="microphone" className="text-sm font-medium text-gray-800">Recording microphone</label>
            <select id="microphone" className={fieldClass} value={selectedDeviceId} onChange={(event) => setSelectedDeviceId(event.target.value)}>
              <option value="">System default microphone</option>
              {devices.map((device, index) => <option key={device.deviceId || index} value={device.deviceId}>{device.label || `Microphone ${index + 1}`}</option>)}
            </select>
            <div className="mt-4 flex items-center gap-3">
              <button type="button" className={buttonClass} onClick={requestMicAccess}>Check microphone</button>
              <span aria-live="polite" className="text-sm text-gray-600">{micStatus}</span>
            </div>
          </div>
        )}

        {activeSection === "07" && (
          <div className="rounded-xl border border-gray-200 p-5">
            <label htmlFor="timer-preset" className="text-sm font-medium text-gray-800">Default timer duration</label>
            <select id="timer-preset" className={fieldClass} value={timeId} onChange={(event) => selectTimer(event.target.value)}>
              {TimerData.map((preset) => <option key={preset.id} value={preset.id}>{preset.time} minutes</option>)}
            </select>
            <p className="mt-2 text-xs text-gray-500">Selecting a preset updates the operator timer and syncs it to Firebase. A running timer keeps its current time.</p>
            {timerStatus && <p aria-live="polite" className="mt-3 text-sm text-gray-600">{timerStatus}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
