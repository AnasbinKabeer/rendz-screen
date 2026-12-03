
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { storage } from "@/firerbase/firebase";
import { ref, uploadBytes } from "firebase/storage";

import { MdFiberManualRecord } from "react-icons/md";
import { FaSave, FaStop } from "react-icons/fa";
import { CircleCheckBig, Loader2 } from "lucide-react";

import { useProgrameContext } from "@/context/programContext";

const VoiceRecorder = () => {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [devices, setDevices] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [savedFiles, setSavedFiles] = useState({});
  const [error, setError] = useState("");

  const {
    selectedDeviceId,
    setSelectedDeviceId,
    codeData,
  } = useProgrameContext();

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const analyserRef = useRef(null);
  const audioContextRef = useRef(null);
  const animationFrameRef = useRef(null);
  const audioURLRef = useRef(null);

  const fileName = codeData
    ? `${codeData.program || "program"}-${codeData.code || "unknown"}`
      .replace(/[^a-zA-Z0-9_-]/g, "_")
    : "unknown";

  // Load saved files after mounting (safe for Next.js).
  useEffect(() => {
    try {
      const stored = localStorage.getItem("savedFiles");
      setSavedFiles(stored ? JSON.parse(stored) : {});
    } catch (error) {
      console.error("Could not load saved files:", error);
      setSavedFiles({});
    }
  }, []);

  // Persist saved-file status.
  useEffect(() => {
    try {
      localStorage.setItem("savedFiles", JSON.stringify(savedFiles));
    } catch (error) {
      console.error("Could not save local file status:", error);
    }
  }, [savedFiles]);

  // Stop microphone and release audio resources.
  const cleanupAudio = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
      audioContextRef.current = null;
    }

    analyserRef.current = null;
  }, []);

  // Enumerate microphone devices.
  const getDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;

      const devicesList = await navigator.mediaDevices.enumerateDevices();

      const audioInputDevices = devicesList.filter(
        (device) => device.kind === "audioinput"
      );

      setDevices(audioInputDevices);

      if (
        !selectedDeviceId &&
        audioInputDevices.length > 0
      ) {
        setSelectedDeviceId(audioInputDevices[0].deviceId);
      }
    } catch (error) {
      console.error("Error accessing microphone devices:", error);
      setError("Unable to load microphone devices.");
    }
  }, [selectedDeviceId, setSelectedDeviceId]);

  useEffect(() => {
    getDevices();

    if (!navigator.mediaDevices) return;

    navigator.mediaDevices.addEventListener(
      "devicechange",
      getDevices
    );

    return () => {
      navigator.mediaDevices.removeEventListener(
        "devicechange",
        getDevices
      );
    };
  }, [getDevices]);

  // Audio visualization using requestAnimationFrame.
  const visualize = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;

    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!canvasRef.current || !analyserRef.current) return;

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = canvas.width / bufferLength;
      let x = 0;

      dataArray.forEach((value) => {
        const barHeight = (value / 255) * canvas.height;

        const r = 255 - value;
        const g = value;
        const b = 50;

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;

        ctx.fillRect(
          x,
          canvas.height - barHeight,
          Math.max(1, barWidth - 1),
          barHeight
        );

        x += barWidth;
      });

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();
  };

  // Start recording.
  const startRecording = async () => {
    try {
      setError("");
      setAudioBlob(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone access is not supported.");
      }

      if (!window.MediaRecorder) {
        throw new Error("Audio recording is not supported.");
      }

      // Release any previous audio resources.
      cleanupAudio();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : true,
      });

      streamRef.current = stream;

      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      const audioContext = new AudioContextClass();
      await audioContext.resume();

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      visualize();

      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";

        const blob = new Blob(audioChunksRef.current, {
          type: mimeType,
        });

        setAudioBlob(blob);
        audioChunksRef.current = [];

        cleanupAudio();
        setRecording(false);
      };

      recorder.onerror = (event) => {
        console.error("Recording error:", event.error);
        setError("Recording failed. Please try again.");
        cleanupAudio();
        setRecording(false);
      };

      recorder.start();
      setRecording(true);
    } catch (error) {
      console.error("Error starting recording:", error);

      setError(
        error.name === "NotAllowedError"
          ? "Microphone permission denied. Please allow microphone access."
          : error.message || "Unable to start recording."
      );

      cleanupAudio();
      setRecording(false);
    }
  };

  // Stop recording.
  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  };

  // Upload audio to Firebase Storage.
  const uploadToFirebase = async () => {
    if (!audioBlob || isSaving) return;

    try {
      setError("");
      setIsSaving(true);

      const fileRef = ref(storage, `audio/${fileName}.webm`);

      await uploadBytes(fileRef, audioBlob, {
        contentType: audioBlob.type || "audio/webm",
      });

      setSavedFiles((previous) => ({
        ...previous,
        [fileName]: true,
      }));
    } catch (error) {
      console.error("Upload failed:", error);
      setError("Audio upload failed. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Cleanup when component unmounts.
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }

      cleanupAudio();

      if (audioURLRef.current) {
        URL.revokeObjectURL(audioURLRef.current);
      }
    };
  }, [cleanupAudio]);

  return (
    <div className="w-[300px] flex-1 p-4 mt-8 bg-white border border-zinc-200 rounded-lg flex flex-col gap-4 text-gray-900">

      <div className="text-center pt-2 pb-4 text-zinc-500 text-sm font-medium">
        Audio Recorder
      </div>

      {/* File information */}
      <div className="text-xs flex justify-between px-1 min-h-5 gap-2">
        <p className="text-zinc-400 truncate">
          File Name:{" "}
          <span className="text-blue-600">{fileName}</span>
        </p>

        <p className="flex items-center gap-1 shrink-0">
          {savedFiles[fileName] ? (
            <span className="flex items-center gap-1 text-green-700">
              Saved <CircleCheckBig size={16} />
            </span>
          ) : (
            <span className="text-red-500">Not Saved</span>
          )}
        </p>
      </div>

      {/* Microphone selector */}
      <div className="flex gap-2 items-center">
        <label className="text-sm shrink-0">Input:</label>

        <select
          value={selectedDeviceId || ""}
          onChange={(event) => setSelectedDeviceId(event.target.value)}
          disabled={recording}
          className="border rounded px-2 py-1 w-full min-w-0 text-xs"
        >
          {devices.map((device, index) => (
            <option
              key={device.deviceId || index}
              value={device.deviceId}
            >
              {device.label || `Microphone ${index + 1}`}
            </option>
          ))}
        </select>
      </div>

      {/* Audio visualization */}
      <canvas
        ref={canvasRef}
        width={600}
        height={120}
        className="w-full h-24 mt-4 rounded-lg bg-black border border-zinc-300"
      />

      {/* Error message */}
      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}

      {/* Recording controls */}
      <div className="flex gap-2 mt-2">

        {!recording ? (
          <button
            className="flex justify-center items-center gap-1 w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
            onClick={startRecording}
          >
            <MdFiberManualRecord size={18} />
            Record
          </button>
        ) : (
          <button
            className="flex justify-center items-center gap-1 w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={stopRecording}
          >
            <FaStop size={18} />
            Stop
          </button>
        )}

        <button
          className={`flex justify-center items-center gap-2 w-full px-4 py-2 rounded text-white ${isSaving || !audioBlob
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
            }`}
          onClick={uploadToFirebase}
          disabled={!audioBlob || isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Saving
            </>
          ) : (
            <>
              <FaSave />
              Save
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default VoiceRecorder;
