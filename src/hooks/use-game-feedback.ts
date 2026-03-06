"use client";

import confetti from "canvas-confetti";
import { useEffect, useRef } from "react";
import { useWebHaptics } from "web-haptics/react";

type ToneStep = {
  frequency: number;
  durationMs: number;
  gain: number;
  delayMs?: number;
  type?: OscillatorType;
};

export function useGameFeedback() {
  const { trigger } = useWebHaptics();
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (!audioContextRef.current) {
        return;
      }

      void audioContextRef.current.close();
      audioContextRef.current = null;
    };
  }, []);

  async function ensureAudioContext() {
    if (
      typeof window === "undefined" ||
      typeof window.AudioContext === "undefined"
    ) {
      return null;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
    }

    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }

    return audioContextRef.current;
  }

  async function playToneSequence(sequence: ToneStep[]) {
    const audioContext = await ensureAudioContext();

    if (!audioContext) {
      return;
    }

    const startAt = audioContext.currentTime + 0.01;

    for (const step of sequence) {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      const noteStartAt = startAt + (step.delayMs ?? 0) / 1000;
      const noteEndAt = noteStartAt + step.durationMs / 1000;

      oscillator.type = step.type ?? "sine";
      oscillator.frequency.setValueAtTime(step.frequency, noteStartAt);
      gainNode.gain.setValueAtTime(0.0001, noteStartAt);
      gainNode.gain.exponentialRampToValueAtTime(step.gain, noteStartAt + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, noteEndAt);

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.start(noteStartAt);
      oscillator.stop(noteEndAt);
    }
  }

  function fireConfettiBurst() {
    void confetti({
      angle: 45,
      colors: ["#c95c2b", "#f3b563", "#1c1c1a", "#fff6e9"],
      origin: { x: 0.12, y: 0.75 },
      particleCount: 120,
      spread: 72,
      startVelocity: 80,
    });
    void confetti({
      angle: 135,
      colors: ["#c95c2b", "#f3b563", "#1c1c1a", "#fff6e9"],
      origin: { x: 0.88, y: 0.75 },
      particleCount: 120,
      spread: 72,
      startVelocity: 80,
    });
  }

  function triggerSelectionFeedback() {
    void trigger("selection");
    void playToneSequence([
      { durationMs: 50, frequency: 520, gain: 0.03, type: "triangle" },
    ]);
  }

  function triggerStartFeedback() {
    void trigger("medium");
    void playToneSequence([
      { durationMs: 90, frequency: 420, gain: 0.05, type: "triangle" },
      {
        delayMs: 80,
        durationMs: 120,
        frequency: 620,
        gain: 0.05,
        type: "triangle",
      },
    ]);
  }

  function triggerCorrectFeedback() {
    void trigger("light");
    void playToneSequence([
      { durationMs: 60, frequency: 540, gain: 0.035, type: "sine" },
    ]);
  }

  function triggerWrongFeedback() {
    void trigger("error");
    void playToneSequence([
      { durationMs: 90, frequency: 220, gain: 0.06, type: "sawtooth" },
      {
        delayMs: 70,
        durationMs: 120,
        frequency: 160,
        gain: 0.055,
        type: "sawtooth",
      },
    ]);
  }

  function triggerCompleteFeedback() {
    void trigger("success");
    void playToneSequence([
      { durationMs: 80, frequency: 660, gain: 0.045, type: "triangle" },
      {
        delayMs: 70,
        durationMs: 110,
        frequency: 880,
        gain: 0.05,
        type: "triangle",
      },
    ]);
  }

  function triggerRecordFeedback() {
    void trigger("success");
    fireConfettiBurst();
    void playToneSequence([
      { durationMs: 90, frequency: 660, gain: 0.045, type: "triangle" },
      {
        delayMs: 70,
        durationMs: 110,
        frequency: 880,
        gain: 0.05,
        type: "triangle",
      },
      {
        delayMs: 160,
        durationMs: 150,
        frequency: 1180,
        gain: 0.05,
        type: "triangle",
      },
    ]);
  }

  return {
    triggerCompleteFeedback,
    triggerCorrectFeedback,
    triggerRecordFeedback,
    triggerSelectionFeedback,
    triggerStartFeedback,
    triggerWrongFeedback,
  };
}
