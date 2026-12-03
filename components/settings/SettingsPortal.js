
"use client";

import React, { useState } from "react";

import { BsFillBoxFill, BsInfoCircleFill } from "react-icons/bs";
import { FaCode } from "react-icons/fa";
import { MdOutlineMonitor } from "react-icons/md";
import { LuPresentation } from "react-icons/lu";
import { PiDotsThreeVerticalBold } from "react-icons/pi";
import { FaRecordVinyl } from "react-icons/fa6";
import { IoTimer } from "react-icons/io5";

const settingsData = [
    { id: "01", name: "General", Icon: BsFillBoxFill },
    { id: "02", name: "API", Icon: FaCode },
    { id: "03", name: "About", Icon: BsInfoCircleFill },
    { id: "04", name: "Monitor", Icon: MdOutlineMonitor },
    { id: "05", name: "PreScreen", Icon: LuPresentation },
    { id: "06", name: "Audio Recorder", Icon: FaRecordVinyl },
    { id: "07", name: "Timer", Icon: IoTimer },
];

export default function SettingsPortal({
    activeSection,
    setActiveSection,
}) {

    const handleClick = (item) => {
        setActiveSection(item.id);
    };



    return (
        <aside className="w-[300px] h-[95vh] ml-2 shrink-0">
            <div className="bg-white w-full h-full rounded-xl border border-zinc-200 p-4 overflow-auto no-scrollbar">

                {/* Header */}
                <div className="flex justify-between items-center px-2 pb-6">
                    <p className="text-center w-full text-zinc-500 text-sm font-medium">
                        Settings
                    </p>
                </div>

                {/* Settings navigation */}
                <div className="flex flex-col gap-2">
                    {settingsData.map((item) => {
                        const Icon = item.Icon;
                        const isActive = item.id === activeSection;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleClick(item)}
                                aria-pressed={isActive}
                                className={`w-full flex items-center justify-between cursor-pointer text-sm px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isActive
                                    ? "bg-violet-600 text-white shadow-sm"
                                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Icon size={17} />
                                    <span>{item.name}</span>
                                </div>

                                <PiDotsThreeVerticalBold
                                    size={18}
                                    className={isActive ? "text-white/70" : "text-gray-400"}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}
