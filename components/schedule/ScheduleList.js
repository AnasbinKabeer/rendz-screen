
"use client";

import React, { useState } from "react";

const categories = [
    "Minor",
    "Primer",
    "SubJunior",
    "Junior",
    "Senior",
];

export default function ScheduleList() {
    const [selectedCategory, setSelectedCategory] = useState(null);

    return (
        <main className="w-[800px] rounded-lg h-[200px] mt-6 flex gap-4 text-blue-900">
            <div className="w-full border rounded-lg bg-white p-6 flex flex-col">

                {/* TITLE */}

                <div className="h-5 flex items-center justify-center">
                    <p className="text-sm text-gray-500">
                        Schedule - Stage 01
                    </p>
                </div>

                {/* CATEGORY SELECTOR */}

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-x-2 gap-y-2 p-4">

                    {categories.map((category) => {
                        const isSelected = selectedCategory === category;

                        return (
                            <button
                                key={category}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setSelectedCategory(category)}
                                className={`border rounded-lg py-1.5 text-sm px-2 transition-colors font-medium ${isSelected
                                    ? "border-blue-500 bg-blue-500 text-white"
                                    : "border-gray-300 bg-white text-blue-900 hover:bg-blue-500 hover:text-white"
                                    }`}
                            >
                                {category}
                            </button>
                        );
                    })}

                </div>

                {/* SELECTED CATEGORY */}

                {selectedCategory && (
                    <p className="text-center text-xs text-gray-500">
                        Selected: {selectedCategory}
                    </p>
                )}

            </div>
        </main>
    );
}
