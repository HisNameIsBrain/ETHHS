"use client";

import { useEffect, useState, type ReactNode } from "react";

interface EthubIntroProps {
  children: ReactNode;
}

export default function EthubIntro({ children }: EthubIntroProps) {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);

  // Fallback if the video fails to play.
  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
    }, 15000);

    return () => clearTimeout(timer);
  }, []);

  // Remove the loading screen after fading out.
  useEffect(() => {
    if (!fadeOut) return;

    const timer = setTimeout(() => {
      setVisible(false);
    }, 700);

    return () => clearTimeout(timer);
  }, [fadeOut]);

  return (
    <>
      {/* Website content */}
      <div inert={visible}>{children}</div>

      {/* Loading screen */}
      {visible && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#000000] transition-opacity duration-700"
          style={{
            opacity: fadeOut ? 0 : 1,
          }}
        >
          {/* ETHUB introduction video */}
          <video
            src="/ethub-intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => setFadeOut(true)}
            onError={() => setFadeOut(true)}
            onTimeUpdate={(event) => {
              const video = event.currentTarget;

              if (Number.isFinite(video.duration) && video.duration > 0) {
                setProgress((video.currentTime / video.duration) * 100);
              }
            }}
            className="w-[280px] max-w-[75vw] object-contain bg-black sm:w-[340px]"
          />

          {/* ETECHHUB HOST STAND */}
          <h1 className="mt-4 px-4 text-center text-lg font-bold tracking-[0.25em] text-white sm:text-2xl">
            ETH HostStand
          </h1>

          {/* Rainbow loading bar */}
          <div className="relative mt-6 h-1 w-64 max-w-[70vw] rounded-full bg-neutral-800">
            <div
              className="relative h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, #ff004c, #ff9900, #ffff00, #00ff88, #00d9ff, #8844ff, #ff00cc)",
                boxShadow: "0 0 10px #8844ff, 0 0 20px #00d9ff66",
              }}
            >
              {/* Rainbow glow */}
              <div
                className="absolute inset-0 rounded-full opacity-80 blur-md"
                style={{
                  background: "inherit",
                }}
              />
            </div>
          </div>

          {/* Loading status */}
          <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-neutral-500">
            INITIALIZING WORKSPACE
          </p>
        </div>
      )}
    </>
  );
}
