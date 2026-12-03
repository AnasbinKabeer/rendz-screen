
"use client";

import { useState, useEffect, useRef } from "react";
import { TimerData } from "./timer-data";
import { useProgrameContext } from "@/context/programContext";

const OnlineTimer = () => {
  const {
    time,
    timeId,
  } = useProgrameContext();

  const [audioReady, setAudioReady] = useState(false);

  const autoWarningBellRef = useRef(null);
  const autoLastBellRef = useRef(null);

  const warningPlayedRef = useRef(false);
  const finalPlayedRef = useRef(false);

  // -----------------------------------------
  // SELECTED TIMER PRESET
  // -----------------------------------------

  const selectedTimer =
    TimerData.find((item) => item.id === Number(timeId)) ||
    TimerData[0];

  // -----------------------------------------
  // TIME HELPERS
  // -----------------------------------------

  const formatTime = (seconds) => {
    const safeSeconds = Math.max(
      0,
      Math.floor(Number(seconds) || 0)
    );

    const minutes = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  };

  const parseTimeToSeconds = (timeString) => {
    if (typeof timeString !== "string") return 0;

    const [minutes, seconds] = timeString
      .split(":")
      .map(Number);

    if (
      !Number.isFinite(minutes) ||
      !Number.isFinite(seconds)
    ) {
      return 0;
    }

    return minutes * 60 + seconds;
  };

  const warningTimeInSeconds = parseTimeToSeconds(
    selectedTimer.warning
  );

  const finalTimeInSeconds = parseTimeToSeconds(
    selectedTimer.final
  );

  // -----------------------------------------
  // AUDIO INITIALIZATION
  // -----------------------------------------

  useEffect(() => {
    const warningAudio = new Audio("/audio/oldwarning.mp3");
    const finalAudio = new Audio("/audio/last.mp3");

    warningAudio.preload = "auto";
    finalAudio.preload = "auto";

    autoWarningBellRef.current = warningAudio;
    autoLastBellRef.current = finalAudio;

    setAudioReady(true);

    return () => {
      warningAudio.pause();
      finalAudio.pause();

      autoWarningBellRef.current = null;
      autoLastBellRef.current = null;
    };
  }, []);

  // -----------------------------------------
  // SAFE AUDIO PLAYBACK
  // -----------------------------------------

  const playAudio = async (audioRef) => {
    const audio = audioRef.current;

    if (!audio) return;

    try {
      audio.currentTime = 0;
      await audio.play();
    } catch (error) {
      console.error("Automatic timer bell failed:", error);
    }
  };

  const autoWarningBell = () => {
    playAudio(autoWarningBellRef);
  };

  const autoLastBell = () => {
    playAudio(autoLastBellRef);
  };

  // -----------------------------------------
  // RESET BELL FLAGS
  // -----------------------------------------

  useEffect(() => {
    warningPlayedRef.current = false;
    finalPlayedRef.current = false;
  }, [timeId]);

  // -----------------------------------------
  // AUTOMATIC WARNING / FINAL BELLS
  // -----------------------------------------

  useEffect(() => {
    if (!audioReady) return;

    // Reset bell flags when timer is reset or
    // moves below the relevant thresholds.
    if (time < warningTimeInSeconds) {
      warningPlayedRef.current = false;
    }

    if (time < finalTimeInSeconds) {
      finalPlayedRef.current = false;
    }

    // Warning bell.
    if (
      time === warningTimeInSeconds &&
      !warningPlayedRef.current
    ) {
      warningPlayedRef.current = true;
      console.log("Warning bell");
      autoWarningBell();
    }

    // Final bell.
    if (
      time === finalTimeInSeconds &&
      !finalPlayedRef.current
    ) {
      finalPlayedRef.current = true;
      console.log("Final bell");
      autoLastBell();
    }
  }, [
    time,
    timeId,
    audioReady,
    warningTimeInSeconds,
    finalTimeInSeconds,
  ]);

  // -----------------------------------------
  // RENDER
  // -----------------------------------------

  return (
    <div className="flex flex-col items-center justify-between">

      {/* TIMER DISPLAY */}

      <div className="text-7xl mt-4">
        {formatTime(time)}
      </div>

      {/* WARNING AND FINAL TIME */}

      <div className="text-xs flex py-1 px-4 gap-2 items-center rounded-lg text-zinc-500">

        <span className="text-right">
          {selectedTimer.warning}
          <p>Warning</p>
        </span>

        <hr className="h-6 w-[1px] bg-zinc-300" />

        <span>
          <p>{selectedTimer.final}</p>
          <p>Final bell</p>
        </span>

      </div>
    </div>
  );
};

export default OnlineTimer;
