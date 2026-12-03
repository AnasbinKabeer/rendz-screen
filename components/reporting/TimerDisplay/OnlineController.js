
"use client";

import { BellRing, TimerReset } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { FaCirclePlay, FaCirclePause } from "react-icons/fa6";
import { ref, set } from "firebase/database";

import { db } from "@/firerbase/firebase";
import { TimerData } from "./timer-data";
import { useProgrameContext } from "@/context/programContext";

const OnlineController = () => {
    const {
        timeId,
        setTimeId,
        isRunning,
        setIsRunning,
        time,
        setTime,
        showPauseIcon,
        setShowPauseIcon,
    } = useProgrameContext();

    // -----------------------------------------
    // REFS
    // -----------------------------------------

    const autoWarningBellRef = useRef(null);
    const autoLastBellRef = useRef(null);
    const clickTimeoutRef = useRef(null);

    const [audioReady, setAudioReady] = useState(false);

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
            if (clickTimeoutRef.current) {
                clearTimeout(clickTimeoutRef.current);
                clickTimeoutRef.current = null;
            }

            warningAudio.pause();
            finalAudio.pause();

            autoWarningBellRef.current = null;
            autoLastBellRef.current = null;
        };
    }, []);

    // -----------------------------------------
    // PLAY AUDIO SAFELY
    // -----------------------------------------

    const playAudio = useCallback(async (audioRef) => {
        const audio = audioRef.current;

        if (!audio) {
            console.warn("Audio is not initialized.");
            return;
        }

        try {
            audio.currentTime = 0;
            await audio.play();
        } catch (error) {
            console.error("Audio playback failed:", error);
        }
    }, []);

    const autoWarningBell = useCallback(() => {
        playAudio(autoWarningBellRef);
    }, [playAudio]);

    const autoLastBell = useCallback(() => {
        playAudio(autoLastBellRef);
    }, [playAudio]);

    // -----------------------------------------
    // FIREBASE TIMER UPDATE
    // -----------------------------------------

    const updateTimerStatus = async (status) => {
        try {
            await Promise.all([
                set(ref(db, "timer/status"), status),
                set(ref(db, "timer/time"), time),
            ]);
        } catch (error) {
            console.error("Firebase timer update failed:", error);
        }
    };

    // -----------------------------------------
    // TIMER PRESET
    // -----------------------------------------

    const handleClick = async (item) => {
        try {
            await set(ref(db, "timer/timeId"), item.id);

            setTimeId(item.id);
        } catch (error) {
            console.error("Failed to update timer preset:", error);
        }
    };

    // -----------------------------------------
    // START TIMER
    // -----------------------------------------

    const startTimer = async () => {
        setIsRunning(true);
        setShowPauseIcon(true);

        await updateTimerStatus("start");
    };

    // -----------------------------------------
    // PAUSE TIMER
    // -----------------------------------------

    const pauseTimer = async () => {
        setIsRunning(false);
        setShowPauseIcon(false);

        await updateTimerStatus("pause");
    };

    // -----------------------------------------
    // RESET TIMER
    // -----------------------------------------

    const resetTimer = async () => {
        // Stop local timer immediately.
        setIsRunning(false);
        setShowPauseIcon(false);
        setTime(0);

        try {
            await Promise.all([
                set(ref(db, "timer/time"), 0),
                set(ref(db, "timer/status"), "reset"),
            ]);
        } catch (error) {
            console.error("Firebase timer reset failed:", error);
        }
    };

    // -----------------------------------------
    // WARNING / FINAL BELL
    // -----------------------------------------

    const handleBellClick = () => {
        // Second click within 250ms = final bell.
        if (clickTimeoutRef.current) {
            clearTimeout(clickTimeoutRef.current);
            clickTimeoutRef.current = null;

            autoLastBell();
            return;
        }

        // First click = warning bell after waiting
        // to determine whether a second click follows.
        clickTimeoutRef.current = setTimeout(() => {
            clickTimeoutRef.current = null;
            autoWarningBell();
        }, 250);
    };

    // -----------------------------------------
    // RENDER
    // -----------------------------------------

    return (
        <>
            {/* TIMER CONTROLS */}

            <div className="flex flex-1 gap-5 items-center justify-center">

                {/* WARNING / FINAL BELL */}

                <div className="relative group">
                    <button
                        type="button"
                        onClick={handleBellClick}
                        disabled={!audioReady}
                        aria-label="Play warning bell or final bell"
                        title="Single click: Warning | Double click: Final"
                        className="flex items-center gap-2 p-4 cursor-pointer bg-gray-700 hover:bg-gray-800 text-white text-lg font-semibold rounded-full shadow-md transition-all duration-300 ease-in-out hover:scale-105 disabled:opacity-50"
                    >
                        <BellRing className="w-3 h-3" />
                    </button>

                    <span className="tooltip absolute bottom-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded whitespace-nowrap">
                        Alarm
                    </span>
                </div>

                {/* START / PAUSE */}

                <div className="relative group">

                    {showPauseIcon ? (
                        <button
                            type="button"
                            onClick={pauseTimer}
                            aria-label="Pause timer"
                            title="Pause timer"
                            className="cursor-pointer transition-all duration-300 ease-in-out hover:scale-105"
                        >
                            <FaCirclePause
                                style={{ fontSize: "65px" }}
                            />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={startTimer}
                            aria-label="Start timer"
                            title="Start timer"
                            className="cursor-pointer transition-all duration-300 ease-in-out hover:scale-105"
                        >
                            <FaCirclePlay
                                style={{ fontSize: "65px" }}
                            />
                        </button>
                    )}

                    <span className="tooltip absolute bottom-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded">
                        {showPauseIcon ? "Pause" : "Start"}
                    </span>
                </div>

                {/* RESET */}

                <div className="relative group">
                    <button
                        type="button"
                        onClick={resetTimer}
                        aria-label="Reset timer"
                        title="Reset timer"
                        className="flex items-center gap-2 p-4 cursor-pointer bg-gray-700 hover:bg-gray-800 text-white text-lg font-semibold rounded-full shadow-md transition-all duration-300 ease-in-out hover:scale-105"
                    >
                        <TimerReset className="w-4 h-4" />
                    </button>

                    <span className="tooltip absolute bottom-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded">
                        Reset
                    </span>
                </div>
            </div>

            {/* TIMER PRESETS */}

            <div className="items-center justify-center flex gap-2">

                {TimerData.map((item) => (
                    <button
                        type="button"
                        key={item.id}
                        onClick={() => handleClick(item)}
                        aria-pressed={timeId === item.id}
                        className={`py-1 text-sm px-3 rounded-lg cursor-pointer transition-colors ${timeId === item.id
                                ? "bg-violet-600 text-white"
                                : "bg-yellow-100 text-zinc-500 hover:bg-yellow-200"
                            }`}
                    >
                        {item.time}
                    </button>
                ))}

            </div>
        </>
    );
};

export default OnlineController;
