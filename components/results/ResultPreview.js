"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { Award, Sparkles } from "lucide-react";
import { useProgrameContext } from "@/context/programContext";

const rankNames = { 1: "FIRST PLACE", 2: "SECOND PLACE", 3: "THIRD PLACE" };

export default function ResultPreview() {
    const { individualResult, programName, showProgramTitle } =
        useProgrameContext();
    const sceneRef = useRef(null);

    const studentName = individualResult?.student || "";
    const campusName = individualResult?.campus || "";
    const rank = String(individualResult?.rank || "");
    const rankName = rankNames[rank] || "RESULT ANNOUNCEMENT";

    const studentLetters = useMemo(
        () => studentName
            .split(" ")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(" ")
            .split(""),
        [studentName]
    );

    useEffect(() => {
        if (!sceneRef.current) return;

        const ctx = gsap.context(() => {
            gsap.fromTo(".motion-orbit", { rotation: -18, scale: 0.88, opacity: 0 }, {
                rotation: 0, scale: 1, opacity: 1, duration: 1.1, stagger: 0.12, ease: "power3.out",
            });
            gsap.to(".motion-orbit", {
                rotation: (index) => index % 2 ? 360 : -360,
                duration: (index) => 28 + index * 9,
                repeat: -1,
                ease: "none",
            });
            gsap.fromTo(".motion-glow", { scale: 0.82, opacity: 0.28 }, {
                scale: 1.14, opacity: 0.62, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut",
            });
            gsap.fromTo(".motion-sweep", { xPercent: -160, opacity: 0 }, {
                xPercent: 180, opacity: 0.7, duration: 1.1, delay: 0.25, ease: "power2.inOut",
            });

            if (individualResult) {
                const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
                timeline.fromTo(".winner-medal", { scale: 0.35, rotate: -24, opacity: 0 }, {
                    scale: 1, rotate: 0, opacity: 1, duration: 0.75, ease: "back.out(1.8)",
                });
                timeline.fromTo(".winner-kicker", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 }, "-=0.36");
                timeline.fromTo(".winner-letter", { y: 38, opacity: 0, rotateX: -65 }, {
                    y: 0, opacity: 1, rotateX: 0, duration: 0.65, stagger: 0.025,
                }, "-=0.2");
                timeline.fromTo(".winner-campus", { y: 14, opacity: 0 }, {
                    y: 0, opacity: 1, duration: 0.45,
                }, "-=0.2");
            } else if (showProgramTitle) {
                gsap.fromTo(".program-title-motion", { y: 24, opacity: 0, filter: "blur(8px)" }, {
                    y: 0, opacity: 1, filter: "blur(0px)", duration: 0.75, stagger: 0.12, ease: "power3.out",
                });
            } else {
                gsap.fromTo(".idle-motion", { y: 12, opacity: 0 }, {
                    y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power3.out",
                });
            }
        }, sceneRef);

        return () => ctx.revert();
    }, [individualResult, showProgramTitle, programName]);

    return (
        <div ref={sceneRef} className="relative isolate h-full w-full overflow-hidden bg-[#080b18] text-white">
            {/* Atmospheric color fields and fine broadcast grid */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(88,55,179,0.38),transparent_52%),linear-gradient(115deg,#080b18_8%,#111735_54%,#090d1d_100%)]" />
            <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_75%,transparent)]" />

            {/* Moving orbital geometry */}
            <div className="motion-glow absolute left-1/2 top-1/2 h-[min(70vw,310px)] w-[min(70vw,310px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/20 blur-[70px]" />
            <div className="motion-orbit absolute left-1/2 top-1/2 h-[min(64vw,340px)] w-[min(64vw,340px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-200/15 [clip-path:inset(0_0_38%_0)]" />
            <div className="motion-orbit absolute left-1/2 top-1/2 h-[min(52vw,280px)] w-[min(72vw,430px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-amber-200/20 [clip-path:inset(0_0_38%_0)]" />
            <div className="motion-sweep absolute -left-1/4 top-0 h-full w-1/3 skew-x-[-24deg] bg-gradient-to-r from-transparent via-white/10 to-transparent blur-md" />

            <div className="relative z-10 flex h-full flex-col px-6 py-5 sm:px-9 sm:py-6">


                <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center text-center">
                    {individualResult ? (
                        <>
                            {/* <div className="winner-medal relative mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-amber-200/50 bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 text-[#241605] shadow-[0_0_45px_rgba(251,191,36,.32)] sm:mb-4 sm:h-20 sm:w-20">
                                <div className="absolute inset-1 rounded-full border border-white/50" />
                                <Award className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={1.7} />
                                <Sparkles className="absolute -right-2 -top-1 h-5 w-5 text-amber-100" />
                            </div> */}

                            <p className="winner-kicker mb-2 text-[10px] font-extrabold tracking-[0.34em] text-amber-200 sm:text-xs">
                                {rankName} <span className="mx-1 text-white/35">·</span> RANK {rank || "—"}
                            </p>
                            <h1 className="max-w-full break-words text-[clamp(25px,5vw,58px)] font-black uppercase leading-[1.02] tracking-[0.04em] text-white [text-shadow:0_3px_28px_rgba(167,139,250,.35)]">
                                {studentLetters.map((char, index) => (
                                    <span key={`${char}-${index}`} className="winner-letter inline-block whitespace-pre">
                                        {char === " " ? "\u00a0" : char}
                                    </span>
                                ))}
                            </h1>
                            <div className="winner-campus mt-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-violet-100/75 sm:text-xs">
                                <span className="h-px w-8 bg-gradient-to-r from-transparent to-amber-300/80" />
                                {campusName || "Outstanding performance"}
                                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-300/80" />
                            </div>
                        </>
                    ) : showProgramTitle ? (
                        <div className="max-w-3xl px-2">
                            <p className="program-title-motion mb-4 text-xs font-bold tracking-[0.38em] text-amber-200 sm:text-sm">
                                RESULT {programName?.order != null ? String(programName.order).padStart(2, "0") : "—"}
                            </p>
                            <h1 className="program-title-motion text-[clamp(28px,5.5vw,64px)] font-black uppercase leading-[1.04] tracking-wide text-white [text-shadow:0_4px_30px_rgba(139,92,246,.38)]">
                                {programName?.name || "Program Name"}
                            </h1>
                            <p className="program-title-motion mt-4 inline-flex rounded-full border border-amber-200/30 bg-amber-100/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-amber-100 sm:text-xs">
                                {programName?.category || "Category"}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <h1 className="idle-motion text-[clamp(22px,4vw,42px)] font-black uppercase tracking-[0.08em] text-white/90">Awaiting result announcement</h1>

                        </div>
                    )}
                </main>


            </div>
        </div>
    );
}
