"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MetronomeAudio } from "@/lib/metronome-audio";
import { DEFAULT_METRONOME, METRONOME_STORAGE_KEY, MetronomeTimeline, normalizeMetronome, type MetronomeBeat, type MetronomeSettings } from "@/lib/metronome";

interface Session {
  audio: MetronomeAudio | null;
  timeline: MetronomeTimeline | null;
  timer: number;
  frame: number;
  sequenceKey: string | undefined;
}

export function useMetronome(sequenceKey?: string) {
  const [settings, setSettings] = useState(DEFAULT_METRONOME);
  const settingsRef = useRef(settings);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [visualOnly, setVisualOnly] = useState(false);
  const [message, setMessage] = useState("");
  const [audioError, setAudioError] = useState(false);
  const [currentBeat, setCurrentBeat] = useState<MetronomeBeat | null>(null);
  const session = useRef<Session | null>(null);

  const dispose = useCallback(() => {
    const previous = session.current;
    session.current = null;
    if (previous) {
      window.clearInterval(previous.timer);
      cancelAnimationFrame(previous.frame);
      previous.timeline?.stop();
      previous.audio?.close();
    }
  }, []);

  const stop = useCallback(() => {
    dispose();
    setPlaying(false);
    setStarting(false);
    setCurrentBeat(null);
  }, [dispose]);

  // A new drawing must never inherit a beat or a pending sound from the previous one.
  useEffect(() => {
    stop();
    return dispose;
  }, [sequenceKey, stop, dispose]);

  useEffect(() => {
    let saved: unknown = null;
    try {
      saved = JSON.parse(localStorage.getItem(METRONOME_STORAGE_KEY) || "null");
    } catch { /* Private browsing and invalid storage use the defaults. */ }
    const restored = normalizeMetronome(saved);
    settingsRef.current = restored;
    setSettings(restored);
    setReady(true);
    const hide = () => {
      if (document.hidden && session.current) {
        stop();
        setMessage("Pausado ao sair da página. Toque em iniciar para retomar.");
      }
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      dispose();
    };
  }, [dispose, stop]);

  const update = useCallback((patch: Partial<MetronomeSettings>) => {
    const next = normalizeMetronome({ ...settingsRef.current, ...patch });
    settingsRef.current = next;
    setSettings(next);
    try { localStorage.setItem(METRONOME_STORAGE_KEY, JSON.stringify(next)); } catch { /* Settings remain usable in memory. */ }
  }, []);

  async function start(withoutAudio = false) {
    if (session.current) return;
    const active: Session = { audio: null, timeline: null, timer: 0, frame: 0, sequenceKey };
    session.current = active;
    setStarting(true);
    setAudioError(false);
    setMessage("");
    try {
      if (!withoutAudio) {
        active.audio = new MetronomeAudio();
        await active.audio.resume();
      }
      if (session.current !== active) return;
      const now = () => active.audio?.time ?? performance.now() / 1000;
      active.timeline = new MetronomeTimeline(now() + 0.06);
      const queue: MetronomeBeat[] = [];
      let displayed: MetronomeBeat | null = null;
      const schedule = () => {
        if (session.current !== active) return;
        for (const event of active.timeline!.schedule(now(), settingsRef.current)) {
          active.audio?.schedule(event, settingsRef.current);
          queue.push(event);
        }
      };
      const draw = () => {
        if (session.current !== active) return;
        const audible = active.audio?.audibleTime ?? now();
        let changed = false;
        while (queue.length && queue[0].time <= audible) {
          displayed = queue.shift()!;
          changed = true;
        }
        if (changed) setCurrentBeat(displayed);
        active.frame = requestAnimationFrame(draw);
      };
      if (active.audio) {
        active.audio.context.onstatechange = () => {
          if (session.current === active && active.audio?.context.state !== "running") {
            stop();
            setMessage("Áudio interrompido. Toque em iniciar para retomar.");
          }
        };
      }
      schedule();
      active.timer = window.setInterval(schedule, 25);
      active.frame = requestAnimationFrame(draw);
      setStarting(false);
      setPlaying(true);
      setVisualOnly(withoutAudio);
    } catch {
      if (session.current !== active) return;
      stop();
      setAudioError(true);
      setMessage("Não foi possível iniciar o áudio. Tente novamente ou continue só com o indicador visual.");
    }
  }

  const sameSequence = session.current?.sequenceKey === sequenceKey;
  return { settings, update, ready, playing: playing && sameSequence, starting: starting && sameSequence, visualOnly, message, audioError, currentBeat: sameSequence ? currentBeat : null, start, stop };
}

export type MetronomeController = ReturnType<typeof useMetronome>;
