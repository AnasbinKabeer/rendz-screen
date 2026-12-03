
"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ref, onValue } from "firebase/database";
import { db } from "../../firerbase/firebase";

export default function Page() {
  const [data, setData] = useState(null);
  const [time, setTime] = useState(0);
  const [status, setStatus] = useState("stop");
  const [showcode, setShowcode] = useState(true);

  // -----------------------------------------
  // REFS
  // -----------------------------------------

  const rootRef = useRef(null);

  const codeRef = useRef(null);
  const popupRef = useRef(null);
  const cardRef = useRef(null);
  const timerRef = useRef(null);
  const circleRef = useRef(null);

  const orderRef = useRef(null);
  const titleRef = useRef(null);
  const categoryRef = useRef(null);

  const lettersRef = useRef([]);
  const campusNameRef = useRef(null);

  // -----------------------------------------
  // SCENE DATA
  // -----------------------------------------

  const hasCode =
    typeof data?.code === "string" &&
    data.code.trim().length > 0;

  const hasResult =
    data?.result &&
    typeof data.result === "object" &&
    !Array.isArray(data.result);

  const hasTitle =
    data?.title &&
    typeof data.title === "object" &&
    !Array.isArray(data.title);

  // Safely parse selected program.
  const selectedProgramParts =
    typeof data?.selectedProgram === "string"
      ? data.selectedProgram.split("|")
      : [];

  const selectedProgramName =
    selectedProgramParts[0]?.trim() || "";

  const selectedProgramCategory =
    selectedProgramParts[1]?.trim() || "";

  // -----------------------------------------
  // ELECTRON IPC LISTENER
  // -----------------------------------------

  useEffect(() => {
    if (!window.electron?.on) {
      console.error("Electron IPC is unavailable.");
      return;
    }

    const unsubscribe = window.electron.on(
      "data-updated",
      (incoming) => {
        if (
          incoming === null ||
          typeof incoming !== "object" ||
          Array.isArray(incoming)
        ) {
          setData(null);
          return;
        }

        setData(incoming);
      }
    );

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  // -----------------------------------------
  // TIMER HELPERS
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

  // -----------------------------------------
  // FIREBASE TIMER LISTENERS
  // -----------------------------------------

  useEffect(() => {
    const statusRef = ref(db, "timer/status");
    const timeRef = ref(db, "timer/time");

    const unsubscribeStatus = onValue(
      statusRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setStatus(snapshot.val());
        }
      },
      (error) => {
        console.error("Timer status listener error:", error);
      }
    );

    const unsubscribeTime = onValue(
      timeRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const value = Number(snapshot.val());

          if (Number.isFinite(value)) {
            setTime(Math.max(0, value));
          }
        }
      },
      (error) => {
        console.error("Timer time listener error:", error);
      }
    );

    return () => {
      unsubscribeStatus();
      unsubscribeTime();
    };
  }, []);

  // -----------------------------------------
  // LOCAL TIMER
  // -----------------------------------------

  useEffect(() => {
    if (status === "reset") {
      setTime(0);
      return;
    }

    if (status !== "start") {
      return;
    }

    const interval = setInterval(() => {
      setTime((previousTime) => previousTime + 1);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [status]);

  // -----------------------------------------
  // CODE POPUP ANIMATION
  // -----------------------------------------

  useEffect(() => {
    if (!hasCode || !popupRef.current) {
      return;
    }

    setShowcode(true);

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        onComplete: () => {
          setShowcode(false);
        },
      });

      timeline
        .fromTo(
          popupRef.current,
          {
            x: "-100%",
            opacity: 0,
          },
          {
            x: "0%",
            opacity: 1,
            duration: 1.2,
            ease: "bounce.out",
          }
        )
        .to(popupRef.current, {
          x: "0%",
          duration: 5,
        })
        .to(popupRef.current, {
          x: "100%",
          opacity: 0,
          duration: 1,
          ease: "power4.inOut",
        });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [data, hasCode]);

  // -----------------------------------------
  // CODE CARD ANIMATIONS
  // -----------------------------------------

  useEffect(() => {
    if (!hasCode) {
      return;
    }

    const ctx = gsap.context(() => {
      if (codeRef.current) {
        gsap.fromTo(
          codeRef.current,
          {
            scale: 0.5,
            y: -100,
          },
          {
            scale: 1,
            y: 0,
            duration: 1,
            ease: "power4.out",
          }
        );
      }

      if (cardRef.current) {
        gsap.to(cardRef.current, {
          y: -20,
          duration: 2,
          yoyo: true,
          repeat: -1,
          repeatDelay: 10,
          ease: "power1.inOut",
          delay: 10,
        });
      }

      if (circleRef.current) {
        gsap.to(circleRef.current, {
          scale: 1.2,
          repeat: -1,
          yoyo: true,
          duration: 1.8,
          ease: "power2.inOut",
        });
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [data, hasCode]);

  // -----------------------------------------
  // TITLE ANIMATION
  // -----------------------------------------

  useEffect(() => {
    if (!hasTitle) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(
        [titleRef.current, categoryRef.current],
        {
          autoAlpha: 0,
          y: 50,
        }
      );

      const timeline = gsap.timeline();

      timeline
        .fromTo(
          orderRef.current,
          {
            autoAlpha: 0,
            scale: 0.5,
            y: 50,
          },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 1,
            ease: "back.out(1.7)",
          }
        )
        .to(orderRef.current, {
          autoAlpha: 0,
          scale: 0.8,
          y: -50,
          duration: 0.8,
          delay: 1,
          ease: "power2.inOut",
        })
        .to(titleRef.current, {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
        })
        .to(
          categoryRef.current,
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: "power3.out",
          },
          "-=0.6"
        );
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [data, hasTitle]);

  // -----------------------------------------
  // RESULT ANIMATION
  // -----------------------------------------

  useEffect(() => {
    if (!hasResult) {
      return;
    }

    const ctx = gsap.context(() => {
      const letters = lettersRef.current.filter(Boolean);

      gsap.set(letters, {
        y: 40,
        scale: 0.5,
        opacity: 0,
      });

      const timeline = gsap.timeline();

      timeline.to(letters, {
        y: 0,
        scale: 1,
        opacity: 1,
        stagger: 0.08,
        duration: 0.8,
        ease: "back.out(1.7)",
      });

      timeline.to(letters, {
        scale: 1.05,
        duration: 0.3,
        ease: "power1.inOut",
        yoyo: true,
        repeat: 1,
        stagger: 0.05,
      });

      if (campusNameRef.current) {
        gsap.fromTo(
          campusNameRef.current,
          {
            opacity: 0,
            y: 40,
          },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            delay: 1.2,
            ease: "power2.out",
          }
        );
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [data?.result, hasResult]);

  // -----------------------------------------
  // TEXT HELPERS
  // -----------------------------------------

  const splitAndCapitalize = (value) => {
    if (typeof value !== "string" || !value.trim()) {
      return [];
    }

    return value
      .trim()
      .split(" ")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1).toLowerCase()
      )
      .join(" ")
      .split("");
  };

  // Reset letter refs before rendering new result letters.
  const studentLetters = hasResult
    ? splitAndCapitalize(data.result.student)
    : [];

  // -----------------------------------------
  // RENDER
  // -----------------------------------------

  return (
    <div
      ref={rootRef}
      className="relative w-full h-screen flex flex-col justify-center items-center overflow-hidden bg-green-600"
    >
      {/* ======================================
          CODE POPUP
      ====================================== */}

      {hasCode && showcode && (
        <div
          ref={popupRef}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="relative z-10 flex items-center justify-center w-full h-full bg-gradient-to-br from-black via-gray-900 to-black shadow-2xl">
            <h1
              ref={codeRef}
              className="text-[140px] sm:text-[200px] md:text-[260px] font-extrabold text-white tracking-tight"
            >
              {data.code}
            </h1>
          </div>
        </div>
      )}

      {/* ======================================
          INFO CARD
      ====================================== */}

      {hasCode && (
        <div
          ref={cardRef}
          className="absolute bottom-4 w-[92%] max-w-6xl px-8 translate-y-52"
        >
          <div className="w-full bg-white rounded-3xl shadow-2xl p-6 flex flex-col sm:flex-row items-center justify-between">
            <div className="flex flex-col sm:flex-row items-center gap-6 px-8">
              <div
                ref={circleRef}
                className="w-20 h-20 flex items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 shadow-lg"
              >
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white">
                  {data.code}
                </h1>
              </div>

              <div className="flex flex-col leading-tight">
                <p className="text-3xl sm:text-4xl font-semibold text-gray-800">
                  {selectedProgramName}
                </p>

                <p className="text-xl sm:text-2xl font-medium text-gray-500">
                  {selectedProgramCategory}
                </p>
              </div>
            </div>

            <span
              ref={timerRef}
              className="mt-6 sm:mt-0 text-violet-600 font-extrabold text-5xl sm:text-6xl"
            >
              {formatTime(time)}
            </span>
          </div>
        </div>
      )}

      {/* ======================================
          INDIVIDUAL RESULT
      ====================================== */}

      {hasResult && (
        <div className="w-full h-screen relative overflow-hidden text-white px-10">
          <div className="absolute inset-0 bg-gradient-to-r from-black via-blue-900 to-red-800 animate-gradient" />

          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise.png')] opacity-10" />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent" />

          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="w-full flex justify-between mt-6">
              <div className="flex items-center gap-6 text-gray-200">
                <p className="px-5 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex items-center justify-center font-semibold text-lg rounded-xl shadow-md">
                  Result {data.programName?.order ?? ""}
                </p>

                <p className="capitalize tracking-wide text-lg sm:text-xl text-gray-300">
                  {data.programName?.name ?? ""}
                  {data.programName?.category
                    ? ` (${data.programName.category})`
                    : ""}
                </p>
              </div>

              <p className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400 text-[80px] drop-shadow-sm">
                #{data.result.rank ?? ""}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center text-center mt-12">
              <div className="text-[15vh] leading-[160px] text-center tracking-wide text-gray-100 drop-shadow-md font-black font-bebas">
                {studentLetters.map((char, index) => (
                  <span
                    key={`${char}-${index}`}
                    ref={(el) => {
                      if (el) {
                        lettersRef.current[index] = el;
                      }
                    }}
                    className="inline"
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </div>

              <div
                ref={campusNameRef}
                className="text-[3vw] opacity-0 mt-6 uppercase tracking-widest text-gray-400 font-medium"
              >
                {data.result.campus ?? ""}
              </div>
            </div>

            <div className="w-full h-1 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full shadow-md mt-10" />
          </div>
        </div>
      )}

      {/* ======================================
          PROGRAM TITLE
      ====================================== */}

      {hasTitle && (
        <div className="w-full h-screen flex items-center justify-center p-8 bg-gradient-to-b from-black via-gray-900 to-black">
          <div className="h-full flex flex-col justify-center items-center rounded-2xl text-center space-y-10">
            <h1
              ref={orderRef}
              className="text-8xl sm:text-9xl font-extrabold text-amber-100"
            >
              Result {data.title.order ?? ""}
            </h1>

            <h2
              ref={titleRef}
              className="text-[12vw] sm:text-[150px] font-extrabold text-white tracking-wide leading-tight drop-shadow-[0_0_35px_rgba(255,255,255,0.2)]"
            >
              {data.title.name ?? ""}
            </h2>

            <h3
              ref={categoryRef}
              className="text-[8vw] sm:text-[100px] capitalize font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-500 drop-shadow-[0_0_20px_rgba(140,100,255,0.5)]"
            >
              {data.title.category ?? ""}
            </h3>

            <div className="w-3/4 h-2 bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 rounded-full shadow-[0_0_25px_rgba(255,120,200,0.7)] mt-10" />
          </div>
        </div>
      )}
    </div>
  );
}
