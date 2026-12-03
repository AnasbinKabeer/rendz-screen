"use client";
import CodeLetterPreview from "@/components/reporting/CodeLetterPreview";
import Header from "@/components/shared/Header";
import ReportingSelector from "@/components/reporting/ReportingSelector";
import VoiceRecorder from "@/components/reporting/VoiceRecorder";
import TimerDisplay from "@/components/reporting/TimerDisplay/TimerDisplay";
import { useState, useEffect } from "react";
import Image from "next/image";
import CameraPreview from "@/components/reporting/CameraPreview";

export default function Home() {




  return (
    <div className="w-full h-[100dvh] bg-gray-50 pt-5 flex justify-evenly">

      {/* Left side */}

      <div className="shrink-0">
        <ReportingSelector />
      </div>

      {/* Middle Section */}
      <div className="min-w-[800px] w-[850px] h-[95vh] rounded-lg flex flex-col items-center justify-center">
        <Header />

        {/* Preview screen */}
        <div className="w-[95%] h-[450px] rounded-2xl overflow-hidden border-4 border-zinc-800 bg-gray-50 shadow-md flex flex-col items-center justify-center text-center text-lg">
          {/* <CameraPreview/> */}
          <Image
            src="/Logo.png"
            alt="Example Image"
            width={500}
            height={300}
          />
        </div>

        <div className=" mt-2  flex gap-3">
          <div className="relative group">
            <div className=" w-2 h-2 cursor-pointer rounded-full bg-gray-500"> </div>
            <span className="tooltip absolute bottom-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded">
              Preview
            </span>



          </div>
          <div className="relative group">
            <div className=" w-2 h-2 cursor-pointer rounded-full bg-violet-500"> </div>
            <span className="tooltip absolute bottom-[-30px]  left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded">
              Preview
            </span>



          </div>
          <div className="relative group">
            <div className=" w-2 h-2 cursor-pointer rounded-full bg-gray-500"> </div>
            <span className="tooltip absolute bottom-[-30px] left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded">
              Audio
            </span>



          </div>

        </div>

        <div className="mt-auto mb-2">
          <TimerDisplay />
        </div>
      </div>


      {/* Right side */}
      <div className="w-[300px] h-[95vh] mr-2 flex flex-col">
        <CodeLetterPreview />
        <VoiceRecorder />
      </div>
    </div>
  );
}
