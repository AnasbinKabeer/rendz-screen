
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RotateCw } from "lucide-react";
import { useProgrameContext } from "@/context/programContext";
import { demoPrograms, demoResultsByProgramId } from "@/lib/demoData";

function ResultPortal() {
  const [resultData, setResultData] = useState(demoPrograms);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);

  const {
    programId,
    setProgramId,
    setSelectedResult,
    setIndividualResult,
    setProgramName,
    announcedIds = [],
  } = useProgrameContext();

  // Fetch available programs
  const fetchData = useCallback(async () => {
    setIsFetching(true);
    setError(null);
    setResultData(demoPrograms);

    if (!programId && demoPrograms.length > 0) {
      setProgramId(demoPrograms[0].id);
      setProgramName(demoPrograms[0]);
    }

    setIsFetching(false);
  }, [programId, setProgramId, setProgramName]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Fetch results whenever selected program changes
  useEffect(() => {
    if (!programId) {
      setSelectedResult(null);
      return;
    }

    setError(null);
    setSelectedResult(demoResultsByProgramId[programId] || []);
  }, [programId, setSelectedResult]);

  // Select a program
  const handleClick = (data) => {
    setIndividualResult(null);
    setProgramId(data.id);
    setProgramName(data);
  };

  // Separate pending and announced programs
  const announcedSet = new Set(announcedIds);

  const remainingResults = resultData.filter(
    (item) => !announcedSet.has(item.order)
  );

  const announcedResults = resultData.filter(
    (item) => announcedSet.has(item.order)
  );

  // Reusable program button
  const renderProgram = (item) => {
    const isActive = item.id === programId;

    return (
      <button
        key={item.id}
        onClick={() => handleClick(item)}
        className={`w-full flex justify-between items-center text-sm px-6 py-3 rounded-lg font-medium transition-colors duration-150
          ${isActive
            ? "bg-violet-600 text-white hover:bg-violet-500"
            : "bg-gray-100 text-gray-800 hover:bg-gray-50"
          }`}
      >
        <div className="flex flex-col items-start min-w-0">
          <p className="text-md font-medium">
            Result {item.order}
          </p>

          <div className="flex gap-1 min-w-0">
            <p
              className={`text-[10px] text-left font-extralight uppercase truncate ${isActive ? "text-gray-100" : "text-zinc-500"
                }`}
            >
              {item.name}
            </p>

            <p
              className={`text-[10px] uppercase font-extralight ${isActive ? "text-yellow-300" : "text-yellow-600"
                }`}
            >
              {item.category}
            </p>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="w-[300px] h-[95vh] ml-2">
      <div className="bg-white w-full h-full rounded-lg border border-zinc-200 p-4 overflow-auto no-scrollbar">

        {/* Header */}
        <div className="flex justify-between w-full items-center px-2 pb-6 gap-2">
          <p className="text-zinc-500 text-sm font-medium">
            Result Portal
          </p>

          <button
            onClick={fetchData}
            disabled={isFetching}
            aria-label="Refresh programs"
            title="Refresh programs"
            className="text-zinc-700 text-sm cursor-pointer disabled:opacity-50"
          >
            <RotateCw
              strokeWidth={2.5}
              size={18}
              className={isFetching ? "animate-spin" : ""}
            />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-3 rounded-lg bg-red-50 border border-red-100 p-3 text-xs text-red-600">
            {error}
          </div>
        )}

        {/* Pending results */}
        <div className="flex flex-col gap-2 mb-4">
          {remainingResults.map(renderProgram)}
        </div>

        {/* Announced results */}
        {announcedResults.length > 0 && (
          <>
            <hr className="my-3 border-zinc-200" />

            <div className="flex flex-col gap-2">
              <p className="text-center text-sm text-gray-600 mb-1">
                Announced Results
              </p>

              {announcedResults.map(renderProgram)}
            </div>
          </>
        )}

        {/* Empty state */}
        {!isFetching && resultData.length === 0 && !error && (
          <p className="text-center text-xs text-gray-400 py-8">
            No programs available.
          </p>
        )}

      </div>
    </div>
  );
}

export default ResultPortal;
