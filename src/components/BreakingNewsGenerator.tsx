"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { accusations, countries, locations } from "@/data/options";

type SlotKey = "country" | "accusation" | "location";

interface SlotState {
  country: string;
  accusation: string;
  location: string;
}

interface SpinningState {
  country: boolean;
  accusation: boolean;
  location: boolean;
}

const SLOT_LISTS: Record<SlotKey, readonly string[]> = {
  country: countries,
  accusation: accusations,
  location: locations,
};

function pickRandom(list: readonly string[], exclude?: string): string {
  if (list.length <= 1) return list[0] ?? "";
  let candidate = list[Math.floor(Math.random() * list.length)];
  let guard = 0;
  while (candidate === exclude && guard < 10) {
    candidate = list[Math.floor(Math.random() * list.length)];
    guard += 1;
  }
  return candidate;
}

const INITIAL_SLOTS: SlotState = {
  country: "Cuba",
  accusation: "was secretly funding Black Lives Matter",
  location: "in Minnesota",
};

const TOTAL_COMBINATIONS = (
  countries.length *
  accusations.length *
  locations.length
).toLocaleString("en-US");

export function BreakingNewsGenerator() {
  const [slots, setSlots] = useState<SlotState>(INITIAL_SLOTS);
  const [spinning, setSpinning] = useState<SpinningState>({
    country: false,
    accusation: false,
    location: false,
  });
  const [lockedFlash, setLockedFlash] = useState<SpinningState>({
    country: false,
    accusation: false,
    location: false,
  });
  const [copied, setCopied] = useState(false);
  const [briefingNumber, setBriefingNumber] = useState(4092);
  const [clock, setClock] = useState("--:--:--");

  const intervalsRef = useRef<Partial<Record<SlotKey, ReturnType<typeof setInterval>>>>({});
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const slotsRef = useRef<SlotState>(INITIAL_SLOTS);

  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const clearSlotTimers = useCallback((slotKey?: SlotKey) => {
    if (slotKey) {
      const existing = intervalsRef.current[slotKey];
      if (existing) {
        clearInterval(existing);
        delete intervalsRef.current[slotKey];
      }
      return;
    }

    (Object.keys(intervalsRef.current) as SlotKey[]).forEach((key) => {
      const id = intervalsRef.current[key];
      if (id) clearInterval(id);
    });
    intervalsRef.current = {};

    timeoutsRef.current.forEach((id) => clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearSlotTimers();
  }, [clearSlotTimers]);

  const animateSlot = useCallback(
    (key: SlotKey, durationMs: number) => {
      clearSlotTimers(key);
      const list = SLOT_LISTS[key];
      const currentValue = slotsRef.current[key];
      const finalValue = pickRandom(list, currentValue);

      setSpinning((prev) => ({ ...prev, [key]: true }));
      setLockedFlash((prev) => ({ ...prev, [key]: false }));

      intervalsRef.current[key] = setInterval(() => {
        const tempValue = list[Math.floor(Math.random() * list.length)];
        setSlots((prev) => ({ ...prev, [key]: tempValue }));
      }, 45);

      const stopTimeout = setTimeout(() => {
        clearSlotTimers(key);
        setSlots((prev) => ({ ...prev, [key]: finalValue }));
        setSpinning((prev) => ({ ...prev, [key]: false }));
        setLockedFlash((prev) => ({ ...prev, [key]: true }));

        const clearFlashTimeout = setTimeout(() => {
          setLockedFlash((prev) => ({ ...prev, [key]: false }));
        }, 480);
        timeoutsRef.current.push(clearFlashTimeout);
      }, durationMs);

      timeoutsRef.current.push(stopTimeout);
    },
    [clearSlotTimers]
  );

  const handleGenerateAll = useCallback(() => {
    setCopied(false);
    setBriefingNumber((prev) => prev + 1);
    animateSlot("country", 380);
    animateSlot("accusation", 620);
    animateSlot("location", 860);
  }, [animateSlot]);

  const handleRerollSlot = useCallback(
    (key: SlotKey) => {
      setCopied(false);
      animateSlot(key, 320);
    },
    [animateSlot]
  );

  const isAnySpinning =
    spinning.country || spinning.accusation || spinning.location;

  const fullHeadline = `${slots.country} ${slots.accusation} ${slots.location}.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullHeadline);
      setCopied(true);
      const t = setTimeout(() => setCopied(false), 2000);
      timeoutsRef.current.push(t);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = fullHeadline;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      const t = setTimeout(() => setCopied(false), 2000);
      timeoutsRef.current.push(t);
    }
  };

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `BREAKING NEWS: ${fullHeadline}`
  )}`;

  const slotCards: {
    key: SlotKey;
    index: string;
    label: string;
    value: string;
    accent: string;
  }[] = [
    {
      key: "country",
      index: "01",
      label: "Foreign Entity",
      value: slots.country,
      accent: "text-red-400",
    },
    {
      key: "accusation",
      index: "02",
      label: "Alleged Plot",
      value: slots.accusation,
      accent: "text-amber-400",
    },
    {
      key: "location",
      index: "03",
      label: "Domestic Target",
      value: slots.location,
      accent: "text-sky-400",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-6 pb-20 sm:px-6 sm:pt-10">
      {/* Broadcast Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded bg-red-600 px-2.5 py-1 shadow-lg shadow-red-900/40">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" />
            <span className="font-display text-sm font-bold tracking-widest text-white uppercase">
              LIVE
            </span>
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-wider text-white uppercase sm:text-xl">
              CCN <span className="text-red-500">/</span> Cable Crisis Network
            </p>
            <p className="font-mono text-[11px] tracking-widest text-zinc-400 uppercase">
              Urgent Geopolitical Excuse Desk
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-zinc-400">
          <span className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-zinc-300">
            BRIEFING #{briefingNumber}
          </span>
          <span className="rounded border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-red-400">
            {clock} LOCAL
          </span>
        </div>
      </header>

      {/* Main Chyron / Headline Stage */}
      <section
        aria-live="polite"
        className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/90 shadow-2xl shadow-black/70"
      >
        {/* Red Breaking News Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-3 w-3 animate-ping rounded-full bg-amber-300 opacity-75" />
            <h1 className="font-display text-base font-bold tracking-[0.18em] text-white uppercase sm:text-lg">
              Breaking News
            </h1>
          </div>
          <span className="font-mono text-[11px] font-semibold tracking-widest text-red-100 uppercase">
            Unverified Press Conference Alert
          </span>
        </div>

        {/* Full Assembled Headline */}
        <div className="border-b border-zinc-800 bg-zinc-950/70 px-5 py-8 sm:px-8 sm:py-10">
          <p className="font-display text-3xl leading-tight font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            <span
              className={
                spinning.country
                  ? "text-red-400/80 blur-[0.5px]"
                  : "text-white"
              }
            >
              {slots.country}
            </span>{" "}
            <span
              className={
                spinning.accusation
                  ? "text-amber-300/80 blur-[0.5px]"
                  : "text-amber-300"
              }
            >
              {slots.accusation}
            </span>{" "}
            <span
              className={
                spinning.location
                  ? "text-sky-300/80 blur-[0.5px]"
                  : "text-white"
              }
            >
              {slots.location}
            </span>
            <span className="text-red-500">.</span>
          </p>
        </div>

        {/* Individual Clickable Re-roll Slots */}
        <div className="grid grid-cols-1 gap-3 p-4 sm:p-6 md:grid-cols-3">
          {slotCards.map((slot) => {
            const isSlotSpinning = spinning[slot.key];
            const isFlashing = lockedFlash[slot.key];

            return (
              <button
                key={slot.key}
                type="button"
                onClick={() => handleRerollSlot(slot.key)}
                title={`Click to re-roll ${slot.label.toLowerCase()}`}
                className={`group relative flex min-h-[116px] cursor-pointer flex-col justify-between rounded-lg border bg-zinc-950/90 p-4 text-left transition-all hover:border-red-500/80 hover:bg-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                  isSlotSpinning
                    ? "border-red-500/80 bg-zinc-900"
                    : "border-zinc-800"
                } ${isFlashing ? "animate-slot-lock" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-bold tracking-widest uppercase ${slot.accent}`}
                  >
                    {slot.index} · {slot.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-400 uppercase transition-colors group-hover:bg-red-600/20 group-hover:text-red-300">
                    <svg
                      className={`h-3 w-3 ${isSlotSpinning ? "animate-spin" : ""}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                      <path d="M21 3v6h-6" />
                    </svg>
                    Re-roll
                  </span>
                </div>

                <p
                  className={`mt-3 text-base font-semibold text-zinc-100 transition-opacity sm:text-lg ${
                    isSlotSpinning ? "opacity-75" : "opacity-100"
                  }`}
                >
                  {slot.value}
                </p>
              </button>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-t border-zinc-800 bg-zinc-950/80 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
          <button
            type="button"
            onClick={handleGenerateAll}
            className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-red-600 px-6 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase shadow-lg shadow-red-900/40 transition-all hover:bg-red-500 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <svg
              className={`h-5 w-5 ${isAnySpinning ? "animate-spin" : ""}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            {isAnySpinning ? "Fabricating Crisis..." : "Generate Crisis"}
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 sm:flex-initial"
            >
              {copied ? (
                <>
                  <svg
                    className="h-4 w-4 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span className="text-emerald-400">Copied Headline</span>
                </>
              ) : (
                <>
                  <svg
                    className="h-4 w-4 text-zinc-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  <span>Copy Headline</span>
                </>
              )}
            </button>

            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 sm:flex-initial"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Share to X</span>
            </a>
          </div>
        </div>
      </section>

      {/* Broadcast Metadata Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-xs text-zinc-500">
        <p>
          Tip: Click any of the three slots above to re-roll a single segment.
        </p>
        <p>
          {countries.length} entities × {accusations.length} plots ×{" "}
          {locations.length} targets = {TOTAL_COMBINATIONS} briefings (satire
          only)
        </p>
      </div>
    </div>
  );
}
