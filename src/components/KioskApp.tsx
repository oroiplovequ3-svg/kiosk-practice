"use client";

import { useEffect, useState } from "react";
import Home from "./Home";
import Practice from "./Practice";
import type { KioskId } from "@/lib/kiosk-data";
import type { Mode } from "@/lib/engine";
import { readSoundPref, stopSpeaking, writeSoundPref } from "@/lib/speech";

type Route = { name: "home" } | { name: "practice"; kioskId: KioskId };

export default function KioskApp() {
  const [route, setRoute] = useState<Route>({ name: "home" });
  const [mode, setMode] = useState<Mode>("mission");
  const [sound, setSound] = useState(true);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    setSound(readSoundPref());
  }, []);

  const toggleSound = () => {
    setSound((prev) => {
      const next = !prev;
      writeSoundPref(next);
      if (!next) stopSpeaking();
      return next;
    });
  };

  const start = (kioskId: KioskId) => {
    setRunId((n) => n + 1);
    setRoute({ name: "practice", kioskId });
  };

  if (route.name === "home") {
    return (
      <Home
        sound={sound}
        onToggleSound={toggleSound}
        mode={mode}
        onModeChange={setMode}
        onStart={start}
      />
    );
  }

  return (
    <Practice
      key={`${route.kioskId}-${runId}`}
      kioskId={route.kioskId}
      mode={mode}
      sound={sound}
      onToggleSound={toggleSound}
      onHome={() => {
        stopSpeaking();
        setRoute({ name: "home" });
      }}
      onRestart={() => setRunId((n) => n + 1)}
      onPickOther={() => {
        stopSpeaking();
        setRoute({ name: "home" });
      }}
    />
  );
}
