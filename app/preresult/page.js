"use client";
import { useEffect, useState, useRef } from "react";
import { gsap } from "gsap";

const Page = () => {
    const [receivedData, setReceivedData] = useState(null);
    const lettersRef = useRef([]);
    const campusNameRef = useRef(null);
    const windowRef = useRef(null);

    useEffect(() => {
        if (window.electron?.on) {
            const unsubscribe = window.electron.on(
                "data-updated",
                (data) => {
                    console.log("Received Data:", data);
                    setReceivedData(data);
                    lettersRef.current = [];
                }
            );

            return () => {
                if (typeof unsubscribe === "function") {
                    unsubscribe();
                }
            };
        }

        // Demo data for browser development
        setReceivedData({
            id: "14",
            name: "Madh Song",
            category: "Senior",
            rank: "1",
            studentName: "Sayyid Hussain Jamalullaily",
            campusName: "Markaz Garden PG1",
        });
    }, []);

    useEffect(() => {
        if (receivedData?.studentName) {
            gsap.killTweensOf(lettersRef.current);

            gsap.fromTo(
                lettersRef.current,
                { y: 20, opacity: 0, scale: 0.8 },
                {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    stagger: 0.05,
                    duration: 0.8,
                    ease: "power2.out",
                }
            );

            if (campusNameRef.current) {
                gsap.fromTo(
                    campusNameRef.current,
                    { opacity: 0, y: 30 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 1,
                        delay: 1.5,
                        ease: "power2.out",
                    }
                );
            }
        }
    }, [receivedData]);

    const splitAndCapitalize = (text) => {
        if (!text) return [];
        return text
            .split(" ")
            .map(
                (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join(" ")
            .split("");
    };

    return (
        <div className="w-full h-screen bg-[#00210f] flex items-center justify-center">
            {receivedData && (
                <div
                    ref={windowRef}
                    className="w-full h-screen relative overflow-hidden text-white px-10"
                >
                    {/* Layered emerald gradient */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_62%_42%,#08723d_0%,#04512d_35%,#012817_70%,#00180f_100%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_85%,rgba(74,222,62,.28),transparent_34%),linear-gradient(110deg,rgba(0,16,10,.45),transparent_62%,rgba(0,15,9,.28))]" />

                    {/* Decorative botanical leaves drawn as vectors */}
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 1600 900"
                        preserveAspectRatio="xMidYMid slice"
                        className="absolute inset-0 h-full w-full opacity-75"
                    >
                        <defs>
                            <linearGradient id="leafFill" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stopColor="#8df05d" />
                                <stop offset=".42" stopColor="#24a84b" />
                                <stop offset="1" stopColor="#06452c" />
                            </linearGradient>
                            <filter id="leafShadow" x="-40%" y="-40%" width="180%" height="180%">
                                <feGaussianBlur in="SourceAlpha" stdDeviation="12" />
                                <feOffset dx="0" dy="10" />
                                <feComponentTransfer><feFuncA type="linear" slope=".32" /></feComponentTransfer>
                                <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
                            </filter>
                            <g id="leaf">
                                <path d="M0 0 C48-104 174-154 286-113 C246-22 111 43 0 0Z" fill="url(#leafFill)" stroke="#9cf66a" strokeOpacity=".46" strokeWidth="2" />
                                <path d="M4-1 C99-24 185-73 276-111 M88-22 L70-65 M139-40 L132-88 M187-63 L205-91 M102-19 L113 13 M158-43 L172-4 M213-70 L231-38" fill="none" stroke="#c4ff83" strokeOpacity=".38" strokeWidth="2" />
                            </g>
                        </defs>

                        {/* Right-side leaf spray */}
                        <g filter="url(#leafShadow)" opacity=".83">
                            <path d="M1240 835 C1260 650 1315 432 1422 196" fill="none" stroke="#53c849" strokeOpacity=".65" strokeWidth="8" />
                            <use href="#leaf" transform="translate(1340 440) rotate(-26) scale(1.18)" />
                            <use href="#leaf" transform="translate(1322 536) rotate(158) scale(.93)" />
                            <use href="#leaf" transform="translate(1370 340) rotate(-34) scale(.82)" />
                            <use href="#leaf" transform="translate(1290 657) rotate(160) scale(.68)" />
                            <use href="#leaf" transform="translate(1412 235) rotate(-48) scale(.58)" />
                        </g>

                        {/* Framing foliage */}
                        <g opacity=".46">
                            <use href="#leaf" transform="translate(-45 116) rotate(15) scale(1.32)" />
                            <use href="#leaf" transform="translate(95 80) rotate(42) scale(.68)" />
                            <use href="#leaf" transform="translate(260 925) rotate(-158) scale(1.1)" />
                            <use href="#leaf" transform="translate(1180 950) rotate(-150) scale(1.08)" />
                        </g>
                    </svg>

                    <div className="absolute inset-0 bg-gradient-to-t from-[#001108]/50 via-transparent to-[#001108]/20" />

                    {/* Content */}
                    <div className="relative z-10 flex flex-col h-full justify-between">
                        {/* Header */}
                        <div className="w-full flex justify-between mt-6">
                            <div className="flex items-center gap-8 text-amber-300">
                                <p className=" px-5 h-14 bg-gradient-to-r from-orange-500 to-amber-400 text-black flex items-center justify-center font-bold text-2xl rounded-2xl shadow-lg">
                                    Result {receivedData.id}123
                                </p>
                                <p className="capitalize tracking-wide text-xl sm:text-2xl">
                                    {receivedData.name} ({receivedData.category})
                                </p>
                            </div>
                            <p className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 text-[100px] drop-shadow-md">
                                #{receivedData.rank}
                            </p>
                        </div>

                        {/* Main Student Name */}
                        <div className="flex flex-col items-center justify-center text-center mt-12">
                            <div className="text-[10vw] leading-[120px] text-center font-[MLU-Jwala] break-words whitespace-normal">
                                {splitAndCapitalize(receivedData.studentName).map((char, index) => (
                                    <span
                                        key={index}
                                        ref={(el) => (lettersRef.current[index] = el)}
                                        className="inline"
                                    >
                                        {char}
                                    </span>
                                ))}
                            </div>


                            {/* Campus Name */}
                            <div
                                ref={campusNameRef}
                                className="text-[3vw] opacity-0 mt-6 uppercase tracking-widest text-amber-100 font-semibold drop-shadow-md"
                            >
                                {receivedData.campusName}
                            </div>
                        </div>

                        {/* Footer bar */}
                        <div className="w-full h-2 bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-400 rounded-full shadow-lg mt-12" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Page;
