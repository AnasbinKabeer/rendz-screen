
"use client";

import { useProgrameContext } from "@/context/programContext";
import { RotateCw } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import { demoPrograms } from "@/lib/demoData";

export default function ReportingSelector() {
  const [data, setData] = useState(demoPrograms);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState("");

  const {
    selectedProgram,
    setSelectedProgram,
    participantsData,
    setParticipantsData,
    codeData,
    setCodeData,
    announcedCode,
    setAnnouncedCode,
    appSettings,
  } = useProgrameContext();

  // -----------------------------------------
  // SAFE CONTEXT VALUES
  // -----------------------------------------

  const participants = Array.isArray(participantsData)
    ? participantsData
    : [];

  const announced = Array.isArray(announcedCode)
    ? announcedCode
    : [];

  // -----------------------------------------
  // PARTICIPANT SORTING
  // -----------------------------------------

  const sortParticipants = useCallback((list) => {
    if (!Array.isArray(list)) return [];

    return [...list]
      .filter(
        (participant) =>
          participant &&
          participant.id != null &&
          typeof participant.code === "string" &&
          participant.code.trim() !== ""
      )
      .sort((a, b) => {
        const codeA = a.code.toUpperCase();
        const codeB = b.code.toUpperCase();

        if (codeA.length !== codeB.length) {
          return codeA.length - codeB.length;
        }

        return codeA.localeCompare(codeB);
      });
  }, []);

  // -----------------------------------------
  // FETCH PROGRAMS
  // -----------------------------------------

  const fetchData = useCallback(async () => {
    setIsFetching(true);
    setError("");
    setData(demoPrograms);
    setIsFetching(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // -----------------------------------------
  // APPLY SELECTED PROGRAM
  // -----------------------------------------

  const applyProgram = useCallback(
    (program) => {
      if (!program) return;

      const value = `${program.name}|${program.category}`;

      const newParticipantsData = sortParticipants(
        program.participantsData
      );

      setSelectedProgram(value);
      setParticipantsData(newParticipantsData);
      setAnnouncedCode([]);

      // Select first participant by default.
      if (newParticipantsData.length > 0) {
        setCodeData(newParticipantsData[0]);
      } else {
        setCodeData(null);
      }
    },
    [
      sortParticipants,
      setSelectedProgram,
      setParticipantsData,
      setAnnouncedCode,
      setCodeData,
    ]
  );

  // -----------------------------------------
  // PROGRAM CHANGE
  // -----------------------------------------

  const handleProgramChange = (event) => {
    const value = event.target.value;

    if (!value) {
      setSelectedProgram("");
      setParticipantsData([]);
      setAnnouncedCode([]);
      setCodeData(null);
      return;
    }

    const [name, category] = value.split("|");

    const selected = data.find(
      (program) =>
        program.name === name &&
        program.category === category
    );

    if (!selected) {
      setError("Selected program could not be found.");
      return;
    }

    applyProgram(selected);
  };

  // -----------------------------------------
  // DEFAULT PROGRAM SELECTION
  // -----------------------------------------

  useEffect(() => {
    if (!data.length || selectedProgram) return;

    applyProgram(data[0]);
  }, [data, selectedProgram, applyProgram]);

  // -----------------------------------------
  // PARTICIPANT SELECTION
  // -----------------------------------------

  const handleClick = (participant) => {
    if (!participant) return;

    setCodeData(participant);
  };

  // -----------------------------------------
  // REMAINING / FINISHED PARTICIPANTS
  // -----------------------------------------

  const remainingStudents = sortParticipants(
    participants.filter(
      (student) => !announced.includes(student.id)
    )
  );

  const announcedStudents = sortParticipants(
    participants.filter(
      (student) => announced.includes(student.id)
    )
  );

  // -----------------------------------------
  // RENDER
  // -----------------------------------------

  return (
    <div className="w-[300px] ml-2 flex flex-col min-h-0 h-full">

      {/* ======================================
          PROGRAM SELECTOR
      ====================================== */}

      <div className="relative bg-white w-full min-h-[90px] rounded-lg border border-zinc-200 p-4 mb-5">

        <p className="text-sm text-center font-medium mb-2 text-zinc-500">
          Program
        </p>

        <button
          type="button"
          aria-label="Refresh programs"
          title="Refresh programs"
          disabled={isFetching}
          className={`text-zinc-700 absolute top-13 left-6 text-sm cursor-pointer transition-transform duration-500 disabled:opacity-50 ${isFetching ? "animate-spin" : ""
            }`}
          onClick={fetchData}
        >
          <RotateCw strokeWidth={2.5} size={18} />
        </button>

        <select
          value={selectedProgram || ""}
          onChange={handleProgramChange}
          disabled={isFetching && data.length === 0}
          className="w-full p-2 px-8 border text-sm rounded-md text-black"
        >
          {!selectedProgram && (
            <option value="">
              ~Select Current Programme~
            </option>
          )}

          {data.map((program, index) => (
            <option
              key={`${program.name}-${program.category}-${index}`}
              value={`${program.name}|${program.category}`}
            >
              {program.name} ({program.category})
            </option>
          ))}
        </select>

        {error && (
          <p className="text-xs text-red-500 mt-2 text-center">
            {error}
          </p>
        )}
      </div>

      {/* ======================================
          PARTICIPANTS LIST
      ====================================== */}

      <div className="bg-white w-full flex-1 min-h-0 rounded-lg border border-zinc-200 p-4 overflow-y-auto no-scrollbar">

        {/* REMAINING */}

        <div className="flex flex-col gap-2">

          {remainingStudents.map((participant) => {
            const isSelected =
              codeData?.id === participant.id;

            return (
              <button
                key={participant.id}
                type="button"
                aria-pressed={isSelected}
                className={`flex justify-between overflow-hidden items-center px-6 py-3 cursor-pointer rounded-lg font-medium text-sm transition-colors duration-100 ${isSelected
                  ? "bg-violet-600 text-white hover:bg-violet-500"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-50"
                  }`}
                onClick={() => handleClick(participant)}
              >
                <p>
                  {participant.code} - {participant.student}
                </p>

                <p>Not Finished</p>
              </button>
            );
          })}

          {remainingStudents.length === 0 &&
            announcedStudents.length === 0 && (
              <p className="text-center text-xs text-gray-500 py-5">
                No participants available.
              </p>
            )}
        </div>

        {/* FINISHED */}

        {announcedStudents.length > 0 && (
          <>
            <hr className="my-3 text-zinc-200" />

            <p className="text-center text-xs text-gray-600 mb-2">
              Finished Programmes
            </p>

            <div className="flex flex-col gap-2">

              {announcedStudents.map((participant) => {
                const isSelected =
                  codeData?.id === participant.id;

                return (
                  <button
                    key={participant.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={`flex justify-between items-center px-3 py-3 cursor-pointer rounded-lg font-medium text-sm transition-colors duration-100 ${isSelected
                      ? "bg-violet-100 text-violet-800"
                      : "bg-gray-200 text-zinc-500 hover:bg-gray-100"
                      }`}
                    onClick={() => handleClick(participant)}
                  >
                    <p>
                      {participant.code} - {participant.student}
                    </p>

                    <p>Finished</p>
                  </button>
                );
              })}

            </div>
          </>
        )}

      </div>
    </div>
  );
}
