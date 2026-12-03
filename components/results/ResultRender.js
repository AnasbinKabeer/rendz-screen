
"use client";

import React, { useMemo } from "react";
import { useProgrameContext } from "@/context/programContext";
import { HiSpeakerphone } from "react-icons/hi";
import PlayAudio from "./PlayRecorder";

export default function ResultRender({ data = [] }) {
  const {
    selectedResult,
    setIndividualResult,
    programName,
    setProgramName,
    setProgramId,
    announcedIds = [],
    setAnnouncedIds,
    individualResult,
    setShowProgramTitle,
  } = useProgrameContext();

  const currentProgram = programName || {};

  // Get the top three winners.
  const newDataFiltered = useMemo(() => {
    if (!Array.isArray(selectedResult)) return [];

    return selectedResult
      .filter((item) =>
        ["1", "2", "3"].includes(String(item.rank))
      )
      .sort(
        (a, b) => Number(a.rank) - Number(b.rank)
      );
  }, [selectedResult]);

  // Send data to the audience display.
  const sendResult = (result) => {
    if (!window.electron?.send) {
      console.error("Electron IPC is not available.");
      return;
    }

    window.electron.send("update-data", {
      result: result || "",
      programName: currentProgram,
    });
  };

  // Show the selected program title.
  const sendProgramTitle = () => {
    if (!currentProgram.name) return;

    // Update controller preview.
    setShowProgramTitle(true);
    setIndividualResult(null);

    // Send title to audience display.
    if (!window.electron?.send) {
      console.error("Electron IPC is not available.");
      return;
    }

    window.electron.send("update-data", {
      title: currentProgram,
    });
  };

  // Select and display an individual winner.
  const handleSelectResult = (item) => {
    if (!item) return;

    // Switch from title preview to winner preview.
    setShowProgramTitle(false);
    setIndividualResult(item);

    // Send winner to audience display.
    sendResult(item);
  };

  // Announce current program and move to the next.
  const handleAnnounce = () => {
    if (currentProgram.order == null) return;

    const updatedAnnouncedIds = [
      ...new Map(
        [...announcedIds, currentProgram.order].map((id) => [
          String(id),
          id,
        ])
      ).values(),
    ];

    setAnnouncedIds(updatedAnnouncedIds);

    // Find the next unannounced program.
    const remainingResults = (Array.isArray(data) ? data : [])
      .filter(
        (item) =>
          !updatedAnnouncedIds.some(
            (id) => String(id) === String(item.order)
          )
      )
      .sort(
        (a, b) => Number(a.order) - Number(b.order)
      );

    if (remainingResults.length > 0) {
      const nextResult = remainingResults[0];

      setProgramName(nextResult);
      setProgramId(nextResult.id);
    } else {
      // No programs remaining.
      setProgramName({});
      setProgramId(null);
    }

    // Clear controller preview.
    setIndividualResult(null);
    setShowProgramTitle(false);

    // Clear audience result.
    sendResult(null);
  };

  // Check whether a winner is currently selected.
  const isSelected = (item) =>
    individualResult?.id != null &&
    String(individualResult.id) === String(item.id);

  return (
    <div className="w-[300px] flex flex-col gap-4">
      <div className="bg-white min-h-100 text-gray-800 w-full rounded-lg border border-zinc-200 p-4 flex flex-col gap-4">

        {/* Header */}
        <p className="text-center text-zinc-500 text-sm font-medium">
          Announcement
        </p>

        {/* Current program */}
        <div className="text-center">
          <p className="text-md text-zinc-600 font-medium">
            Result {currentProgram.order ?? "-"}
          </p>

          <h3 className="font-light uppercase text-blue-600 text-sm">
            {currentProgram.name || "No program selected"}
            {currentProgram.category
              ? ` (${currentProgram.category})`
              : ""}
          </h3>
        </div>

        {/* Show title */}
        <button
          onClick={sendProgramTitle}
          disabled={!currentProgram.name}
          className="btn btn-primary w-full cursor-pointer disabled:opacity-50"
        >
          Show Title
        </button>

        {/* Result selection */}
        <div className="flex gap-2">
          <PlayAudio />

          <div className="flex flex-1 flex-col gap-2">
            {newDataFiltered.map((item) => (
              <button
                key={item.id ?? item.rank}
                onClick={() => handleSelectResult(item)}
                className={`btn btn-secondary flex h-10 cursor-pointer items-center gap-2 text-sm w-full ${isSelected(item)
                    ? "ring-2 ring-blue-500 bg-blue-50"
                    : ""
                  }`}
              >
                {String(item.rank) === "1"
                  ? "First"
                  : String(item.rank) === "2"
                    ? "Second"
                    : "Third"}
              </button>
            ))}

            {newDataFiltered.length === 0 && (
              <p className="text-xs text-center text-gray-400 py-3">
                No winner results available.
              </p>
            )}
          </div>
        </div>

        {/* Announce / advance */}
        <div className="mt-auto">
          <button
            className="btn flex items-center bg-yellow-200 justify-center gap-2 w-full disabled:opacity-50"
            onClick={handleAnnounce}
            disabled={currentProgram.order == null}
          >
            <HiSpeakerphone />
            Announce / Next
          </button>

          <button
            className="btn border bg-gray-50 w-full mt-2 cursor-not-allowed opacity-60"
            disabled
            title="Auto announcement is not implemented yet"
          >
            Auto Announce (Coming Soon)
          </button>
        </div>
      </div>
    </div>
  );
}
