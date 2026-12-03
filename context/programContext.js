
"use client";

import {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
} from "react";

const ProgrameContext = createContext(null);

const defaultAppSettings = {
  eventName: "Rendezvous 26",
  useDemoData: true,
  showRank: true,
  showCampus: true,
};

export function ProgrameProvider({ children }) {
  // -----------------------------------------
  // GENERAL APPLICATION STATE
  // -----------------------------------------

  const [user, setUser] = useState(null);

  // Program announcement
  const [codeData, setCodeData] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [participantsData, setParticipantsData] = useState([]);
  const [announcedCode, setAnnouncedCode] = useState([]);

  // Results
  const [individualResult, setIndividualResult] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [announcedIds, setAnnouncedIds] = useState([]);
  const [programName, setProgramName] = useState("");
  const [programId, setProgramId] = useState(null);
  const [showProgramTitle, setShowProgramTitle] = useState(false);
  const [appSettings, setAppSettings] = useState(defaultAppSettings);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem("rendz-screen-settings");
      if (savedSettings) {
        setAppSettings({
          ...defaultAppSettings,
          ...JSON.parse(savedSettings),
        });
      }
    } catch (error) {
      console.error("Could not load app settings:", error);
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    try {
      localStorage.setItem("rendz-screen-settings", JSON.stringify(appSettings));
    } catch (error) {
      console.error("Could not save app settings:", error);
    }
  }, [appSettings, settingsLoaded]);

  // Device
  const [selectedDeviceId, setSelectedDeviceId] = useState("");

  // -----------------------------------------
  // TIMER STATE
  // -----------------------------------------

  const [time, setTime] = useState(0);
  const [timeId, setTimeId] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const [showPauseIcon, setShowPauseIcon] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [showGo, setShowGo] = useState(false);

  // -----------------------------------------
  // TIMER INTERVAL
  // -----------------------------------------

  useEffect(() => {
    if (!isRunning) return;

    const timerInterval = setInterval(() => {
      setTime((previousTime) => previousTime + 1);
    }, 1000);

    return () => {
      clearInterval(timerInterval);
    };
  }, [isRunning]);

  // -----------------------------------------
  // CONTEXT VALUE
  // -----------------------------------------

  const contextValue = useMemo(
    () => ({
      user,
      setUser,

      codeData,
      setCodeData,

      selectedProgram,
      setSelectedProgram,

      participantsData,
      setParticipantsData,

      announcedCode,
      setAnnouncedCode,

      selectedResult,
      setSelectedResult,

      individualResult,
      setIndividualResult,

      selectedDeviceId,
      setSelectedDeviceId,

      programName,
      setProgramName,

      announcedIds,
      setAnnouncedIds,

      programId,
      setProgramId,

      time,
      setTime,

      timeId,
      setTimeId,

      isRunning,
      setIsRunning,

      showPauseIcon,
      setShowPauseIcon,

      countdown,
      setCountdown,

      showGo,
      setShowGo,

      showProgramTitle,
      setShowProgramTitle,
      appSettings,
      setAppSettings,
    }),
    [
      user,
      codeData,
      selectedProgram,
      participantsData,
      announcedCode,
      selectedResult,
      individualResult,
      selectedDeviceId,
      programName,
      announcedIds,
      programId,
      time,
      timeId,
      isRunning,
      showPauseIcon,
      countdown,
      showGo,
      showProgramTitle,
      appSettings,
    ]
  );

  return (
    <ProgrameContext.Provider value={contextValue}>
      {children}
    </ProgrameContext.Provider>
  );
}

// -----------------------------------------
// CUSTOM CONTEXT HOOK
// -----------------------------------------

export function useProgrameContext() {
  const context = useContext(ProgrameContext);

  if (!context) {
    throw new Error(
      "useProgrameContext must be used inside ProgrameProvider."
    );
  }

  return context;
}
