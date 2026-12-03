
"use client";

import React from "react";
import Header from "@/components/shared/Header";
import StagePortal from "@/components/schedule/StagePortal";
import ScheduleList from "@/components/schedule/ScheduleList";

export default function Page() {
    return (
        <div className="w-full h-[100dvh] bg-gray-50 pt-5 flex justify-evenly gap-4 overflow-x-auto">

            {/* Left side: Stage selection */}
            <div className="shrink-0">
                <StagePortal />
            </div>

            {/* Middle section */}
            <div className="min-w-[800px] w-[850px] h-[95vh] rounded-lg flex flex-col items-center shrink-0">
                <Header />

                {/* Schedule preview */}
                <div className="w-[95%] h-[450px] border-8 border-black bg-gray-200 rounded-3xl flex flex-col items-center justify-center text-center text-lg overflow-hidden">
                    <p className="text-gray-400 text-sm">
                        Schedule preview
                    </p>
                </div>

                {/* Preview indicators */}
                <div className="mt-2 flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-500" />
                    <div className="w-2 h-2 rounded-full bg-gray-500" />
                    <div className="w-2 h-2 rounded-full bg-gray-500" />
                </div>

                {/* Schedule controls */}
                <div className="mt-auto mb-2">
                    <ScheduleList />
                </div>
            </div>

            {/* Right side: Announcement controls */}
            <div className="flex flex-col w-[300px] h-[95vh] mr-2 shrink-0">
                {/* Announcement component will go here */}
            </div>

        </div>
    );
}
