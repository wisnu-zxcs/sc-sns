"use client";

import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Uses the device's Japanese voice; no audio files are stored. */
export function SpeakButton({ text, label }: { text: string; label: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      className="min-w-11 px-2"
      aria-label={`${label}: ${text}`}
      title={label}
      onClick={() => {
        if (!("speechSynthesis" in window)) return;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "ja-JP";
        utterance.rate = 0.85;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }}
    >
      <Volume2 aria-hidden className="size-4" />
    </Button>
  );
}
