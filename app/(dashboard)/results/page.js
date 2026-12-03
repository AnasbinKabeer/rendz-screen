
"use client";

import React, { useState } from "react";
import Header from "@/components/shared/Header";
import ResultPortal from "@/components/results/ResultPortal";
import ResultRender from "@/components/results/ResultRender";
import TeamResult from "@/components/results/TeamResult";
import ResultPreview from "@/components/results/ResultPreview";
import { demoPrograms } from "@/lib/demoData";

export default function Page() {
    const [resultData] = useState(demoPrograms);

    return (
        <div className="w-full min-h-[100dvh] bg-gray-50 pt-5 flex justify-evenly gap-4 overflow-x-auto">

            {/* Left side */}
            <div className="shrink-0">
                <ResultPortal resultData={resultData} />
            </div>

            {/* Middle Section */}
            <div className="min-w-[800px] w-[850px] h-[95vh] rounded-lg flex flex-col items-center shrink-0">
                <Header />




                {/* Audience Screen Preview */}
                <div className="w-[95%] h-[450px] rounded-2xl overflow-hidden border-4 border-zinc-800 shadow-xl">
                    <ResultPreview />
                </div>






                {/* Preview indicators */}
                <div className="mt-3 flex gap-3">
                    {[
                        { color: "bg-gray-500", label: "Preview" },
                        { color: "bg-violet-500", label: "Preview" },
                        { color: "bg-gray-500", label: "Audio" },
                    ].map((item, index) => (
                        <div key={index} className="relative group">
                            <div className={`w-2 h-2 cursor-pointer rounded-full ${item.color}`} />
                            <span className="absolute bottom-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                {item.label}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Team results */}
                <div className="mt-auto mb-2">
                    <TeamResult />
                </div>
            </div>

            {/* Right side */}
            <div className="flex flex-col w-[300px] h-[95vh] mr-2 shrink-0">
                <ResultRender data={resultData} />
            </div>

        </div>
    );
}
