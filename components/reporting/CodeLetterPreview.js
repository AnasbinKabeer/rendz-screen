
"use client";

import { useProgrameContext } from "@/context/programContext";
import React, { useState } from "react";

export default function CodeLetterPreview() {
  const {
    codeData,
    setCodeData,
    participantsData,
    announcedCode,
    setAnnouncedCode,
    selectedProgram,
  } = useProgrameContext();

  const [started, setStarted] = useState(false);

  // Sort participants by code length, then alphabetically.
  const sortParticipants = (list = []) => {
    return [...list]
      .filter(
        (participant) =>
          participant?.id && typeof participant.code === "string" &&
          participant.code.trim()
      )
      .sort((a, b) => {
        const codeA = a.code.trim().toUpperCase();
        const codeB = b.code.trim().toUpperCase();

        if (codeA.length !== codeB.length) {
          return codeA.length - codeB.length;
        }

        return codeA.localeCompare(codeB);
      });
  };

  // Send data to the audience display.
  const sendCODE = (participant) => {
    if (!window.electron?.send) {
      console.error("Electron IPC is not available.");
      return;
    }

    const payload = participant
      ? {
        code: participant.code || "",
        selectedProgram,
      }
      : {
        code: "",
        selectedProgram,
      };

    window.electron.send("update-data", payload);
  };

  // Start announcing the current participant.
  const handleStart = () => {
    if (!codeData?.id || started) return;

    sendCODE(codeData);
    setStarted(true);
  };

  // Complete or skip the current participant.
  const handleComplete = () => {
    if (!codeData?.id) return;

    const currentId = codeData.id;

    // Build the announced list without duplicates.
    const updatedAnnounced = [
      ...new Set([...announcedCode, currentId]),
    ];

    setAnnouncedCode(updatedAnnounced);

    // Find the next participant who has not been announced.
    const remainingResults = sortParticipants(
      participantsData.filter(
        (participant) => !updatedAnnounced.includes(participant.id)
      )
    );

    // Clear the audience display.
    sendCODE(null);

    // Select the next participant.
    setCodeData(remainingResults[0] || null);

    // Reset the start state.
    setStarted(false);
  };

  return (
    <div className="w-[300px] min-h-[340px] bg-white rounded-lg border border-zinc-200 flex flex-col items-center justify-center p-5">
      <div className="text-center w-full">
        <p className="text-sm text-gray-500">Code Letter</p>

        <p className="text-[120px] font-semibold text-blue-700 leading-tight">
          {codeData?.code || "~"}
        </p>

        <p className="text-gray-800 w-full overflow-hidden text-ellipsis whitespace-nowrap">
          {codeData?.student || "No Student"}
        </p>
      </div>

      {/* Start button */}
      <button
        className={`w-full cursor-pointer mt-3 py-3 px-6 rounded-lg text-sm font-medium text-white transition ${started
            ? "bg-green-600 cursor-not-allowed"
            : "bg-gray-800 hover:bg-gray-700"
          } disabled:opacity-50`}
        onClick={handleStart}
        disabled={!codeData?.id || started}
      >
        {started ? "Started" : "Start Program"}
      </button>

      {/* Complete / Skip button */}
      <button
        className="w-full cursor-pointer mt-3 py-3 px-6 text-sm rounded-lg font-medium bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={handleComplete}
        disabled={!codeData?.id}
      >
        {started ? "Complete" : "Skip Participant"}
      </button>
    </div>
  );
}
