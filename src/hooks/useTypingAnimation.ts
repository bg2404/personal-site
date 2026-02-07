import { useState, useEffect, useCallback } from "react";

export const useTypingAnimation = (
  texts: string[],
  typingSpeed = 80,
  deletingSpeed = 40,
  pauseTime = 2000
) => {
  const [displayText, setDisplayText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "paused" | "deleting">("typing");

  const tick = useCallback(() => {
    const currentFullText = texts[textIndex];

    if (phase === "typing") {
      const next = charIndex + 1;
      setCharIndex(next);
      setDisplayText(currentFullText.substring(0, next));
      if (next === currentFullText.length) {
        setPhase("paused");
      }
    } else if (phase === "deleting") {
      const next = charIndex - 1;
      setCharIndex(next);
      setDisplayText(currentFullText.substring(0, next));
      if (next === 0) {
        setPhase("typing");
        setTextIndex((prev) => (prev + 1) % texts.length);
      }
    }
  }, [charIndex, phase, textIndex, texts]);

  useEffect(() => {
    if (phase === "paused") {
      const timeout = setTimeout(() => setPhase("deleting"), pauseTime);
      return () => clearTimeout(timeout);
    }

    const speed = phase === "deleting" ? deletingSpeed : typingSpeed;
    const timeout = setTimeout(tick, speed);
    return () => clearTimeout(timeout);
  }, [tick, phase, typingSpeed, deletingSpeed, pauseTime]);

  return displayText;
};
