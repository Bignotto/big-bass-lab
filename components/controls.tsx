import { useId, type ReactNode } from "react";

interface SegmentedOption<T> {
  value: T;
  label: ReactNode;
  ariaLabel?: string;
}

interface SegmentedProps<T> {
  label: string;
  /** Descrição completa, lida por leitores de tela e mostrada como tooltip. */
  description?: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** `pill`: trilho com pílula deslizante; `dots`: bolinhas numeradas. */
  variant?: "pill" | "dots";
}

export function Segmented<T extends string | number>({ label, description, options, value, onChange, variant = "pill" }: SegmentedProps<T>) {
  const id = useId();
  return (
    <div className="control" role="group" aria-labelledby={id} title={description}>
      <span className="control-label" id={id}>
        {label}
        {description && <span className="sr-only">{` — ${description}`}</span>}
      </span>
      <div className={`segmented segmented-${variant}`}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button key={String(option.value)} type="button" className={active ? "is-active" : undefined} aria-pressed={active} aria-label={option.ariaLabel} onClick={() => onChange(option.value)}>
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, description, checked, onChange }: SwitchProps) {
  return (
    <button type="button" role="switch" className="switch" aria-checked={checked} title={description} onClick={() => onChange(!checked)}>
      <span className="switch-track" aria-hidden="true"><span className="switch-thumb" /></span>
      <span className="switch-label">
        {label}
        {description && <span className="sr-only">{` — ${description}`}</span>}
      </span>
    </button>
  );
}

interface ToggleChipProps {
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  children: ReactNode;
  title?: string;
}

export function ToggleChip({ pressed, onChange, children, title }: ToggleChipProps) {
  return (
    <button type="button" className="toggle-chip" aria-pressed={pressed} title={title} onClick={() => onChange(!pressed)}>
      <span className="toggle-chip-mark" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.2l2 2L8 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      {children}
    </button>
  );
}

interface StepperProps {
  label: string;
  value: number;
  valueLabel: string;
  onChange: (delta: 1 | -1) => void;
  canDecrement: boolean;
  canIncrement: boolean;
  decrementLabel: string;
  incrementLabel: string;
}

export function Stepper({ label, value, valueLabel, onChange, canDecrement, canIncrement, decrementLabel, incrementLabel }: StepperProps) {
  const id = useId();
  return (
    <div className="control" role="group" aria-labelledby={id}>
      <span className="control-label" id={id}>{label}</span>
      <div className="stepper">
        <button type="button" aria-label={decrementLabel} disabled={!canDecrement} onClick={() => onChange(-1)}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <output aria-live="polite" aria-label={valueLabel}>{value}</output>
        <button type="button" aria-label={incrementLabel} disabled={!canIncrement} onClick={() => onChange(1)}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 5h6M5 2v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
    </div>
  );
}
