"use client";

import React, { useState } from "react";

import Header from "@/components/shared/Header";
import SettingsPortal from "@/components/settings/SettingsPortal";
import SettingsPreview from "@/components/settings/SettingsPreview";
import SettingsNotification from "@/components/settings/SettingsNotification";

export default function Page() {
    const [activeSection, setActiveSection] = useState("01");

    return (
        <main className="w-full h-[100dvh] overflow-hidden bg-gray-50 pt-5 flex justify-evenly gap-4">

            <SettingsPortal
                activeSection={activeSection}
                setActiveSection={setActiveSection}
            />

            <section className="min-w-0 min-w-[800px] w-[850px] h-[95vh] rounded-xl flex flex-col items-center">
                <Header />

                <div className="w-[95%] flex-1 min-h-0 mt-3 overflow-hidden rounded-xl bg-gray-200">
                    <SettingsPreview activeSection={activeSection} />
                </div>
            </section>

            <aside className="w-[300px] h-[95vh] shrink-0 mr-2 overflow-y-auto rounded-xl bg-white border border-gray-200">
                <SettingsNotification />
            </aside>

        </main>
    );
}
