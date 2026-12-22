"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Segmented, Stepper, Switch } from "@/components/controls";
import { useMetronome, type MetronomeController } from "@/hooks/useMetronome";
import { METRONOME_SOUNDS } from "@/lib/metronome";

export function Metronome({ compact = false }: { compact?: boolean }) {
  const controller = useMetronome();
  return <MetronomeControls controller={controller} compact={compact} />;
}

interface MetronomeControlsProps {
  controller: MetronomeController;
  compact?: boolean;
  sequence?: { index: number | null; total: number; description: string };
}

export function MetronomeControls({ controller, compact = false, sequence }: MetronomeControlsProps) {
  const id = useId();
  const [expanded, setExpanded] = useState(!compact);
  const [bpmDraft, setBpmDraft] = useState<string | null>(null);
  const { settings, update, ready, playing, starting, visualOnly, message, audioError, currentBeat, start, stop } = controller;
  const beats = currentBeat?.beats ?? settings.beats;

  function commitBpm() {
    if (bpmDraft !== null && bpmDraft.trim()) update({ bpm: Number(bpmDraft) });
    setBpmDraft(null);
  }

  return (
    <section className={`metronome ${compact ? "metronome-compact" : "metronome-full"}${sequence ? " metronome-embedded" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="metronome-heading">
        <div>
          <h2 id={`${id}-title`}>{compact ? "Metrônomo" : "Encontre seu tempo"}</h2>
          <p>{compact ? `${settings.bpm} BPM · ${settings.beats} tempos` : "Respire, conte e toque junto."}</p>
        </div>
        {compact && <div className="metronome-quick-actions">
          <span className="metronome-current" aria-label={`Tempo ${currentBeat ? currentBeat.beat + 1 : 1} de ${beats}`}>{currentBeat ? currentBeat.beat + 1 : "–"}<small> / {beats}</small></span>
          <button className="metronome-mini-play" type="button" disabled={!ready} aria-label={playing || starting ? "Parar metrônomo" : "Iniciar metrônomo"} onClick={() => playing || starting ? stop() : void start()}>{playing || starting ? "■" : "▶"}</button>
          <button className="metronome-expand" type="button" aria-expanded={expanded} aria-controls={`${id}-body`} onClick={() => setExpanded(!expanded)}>{expanded ? "Fechar" : "Ajustar"}</button>
        </div>}
      </div>

      {sequence && <div className="metronome-sequence">
        <p><span>{sequence.description}</span><span className="metronome-sequence-count">{sequence.index === null ? 0 : sequence.index + 1}/{sequence.total}</span></p>
        <div className="progress-track" role="progressbar" aria-label="Progresso das notas do exercício" aria-valuemin={0} aria-valuemax={sequence.total} aria-valuenow={sequence.index === null ? 0 : sequence.index + 1}>
          <span style={{ width: `${sequence.index === null ? 0 : (sequence.index + 1) / sequence.total * 100}%` }} />
        </div>
      </div>}

      <div id={`${id}-body`} hidden={!expanded}>
        <div className="metronome-body">
          <div className="metronome-stage">
            <div className="metronome-tempo">
              <button type="button" aria-label="Diminuir BPM" disabled={!ready || settings.bpm <= 30} onClick={() => { setBpmDraft(null); update({ bpm: settings.bpm - 1 }); }}>−</button>
              <label className="metronome-bpm" htmlFor={`${id}-bpm`}>
                <input id={`${id}-bpm`} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} aria-label="Andamento em BPM, de 30 a 240" value={bpmDraft ?? settings.bpm} disabled={!ready} onChange={(event) => setBpmDraft(event.target.value.replace(/\D/g, ""))} onBlur={commitBpm} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} />
                <span>BATIDAS POR MINUTO</span>
              </label>
              <button type="button" aria-label="Aumentar BPM" disabled={!ready || settings.bpm >= 240} onClick={() => { setBpmDraft(null); update({ bpm: settings.bpm + 1 }); }}>+</button>
            </div>
            <ol className="metronome-beats" aria-label={`${beats} tempos por compasso`}>
              {Array.from({ length: beats }, (_, index) => <li key={index} aria-current={currentBeat?.beat === index ? "step" : undefined} className={`${index === 0 ? "is-first" : ""} ${currentBeat?.beat === index ? "is-current" : ""}`}><span>{index + 1}</span>{index === 0 && <span className="sr-only"> · primeiro tempo</span>}</li>)}
            </ol>
            {!compact && <button className="button button-primary metronome-main-play" type="button" disabled={!ready} onClick={() => playing || starting ? stop() : void start()}>
              <span aria-hidden="true">{playing || starting ? "■" : "▶"}</span>{starting ? "Cancelar início" : playing ? "Parar metrônomo" : "Iniciar metrônomo"}
            </button>}
            <p className="metronome-status" role="status">{playing ? visualOnly || settings.muted || settings.volume === 0 ? "Em andamento · só visual" : "Em andamento" : starting ? "Preparando áudio…" : "Pronto para praticar"}</p>
          </div>

          <fieldset className="metronome-settings" disabled={!ready}>
            <legend className="sr-only">Configurações do metrônomo</legend>
            <Stepper label="Tempos por compasso" value={settings.beats} valueLabel={`${settings.beats} tempos por compasso`} onChange={(delta) => update({ beats: settings.beats + delta })} canDecrement={settings.beats > 1} canIncrement={settings.beats < 12} decrementLabel="Diminuir tempos por compasso" incrementLabel="Aumentar tempos por compasso" />
            <p className="metronome-help">Uma batida por tempo. {playing && beats !== settings.beats ? `O próximo compasso terá ${settings.beats} tempos.` : "O primeiro tempo marca o início do compasso."}</p>
            <Segmented label="Som da batida" value={settings.sound} options={METRONOME_SOUNDS.map((sound) => ({ value: sound.value, label: sound.label, ariaLabel: sound.description }))} onChange={(sound) => update({ sound })} />
            <Switch label="Acentuar primeiro tempo" checked={settings.accent} onChange={(accent) => update({ accent })} />
            <div className="metronome-volume">
              <label className="control-label" htmlFor={`${id}-volume`}>Volume <span>{settings.volume}%</span></label>
              <input id={`${id}-volume`} type="range" min="0" max="100" value={settings.volume} onChange={(event) => update({ volume: Number(event.target.value) })} />
            </div>
            <Switch label="Silenciar som" checked={settings.muted} onChange={(muted) => update({ muted })} />
            <p className="metronome-help">Mantenha esta página visível enquanto pratica. Ao sair, o metrônomo pausa.</p>
          </fieldset>
        </div>
        {compact && <div className="metronome-footer"><p>{sequence ? "Uma nota por batida. A sequência se repete até você parar." : "Um pulso constante para sua prática."}</p><Link href="/metronomo">Abrir página do metrônomo ↗</Link></div>}
      </div>
      {message && <div className="metronome-message" role="status"><p>{message}</p>{audioError && <button type="button" className="button button-secondary" onClick={() => void start(true)}>Continuar só visual</button>}</div>}
    </section>
  );
}
