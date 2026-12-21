import type { CSSProperties } from "react";
import { NOTES, type NoteName, noteDisplay, noteNamePt } from "@/lib/music";

interface RootKeyboardProps {
  root: NoteName;
  onSelect: (note: NoteName) => void;
}

/** Seletor de tônica em forma de teclado: notas naturais nas teclas brancas, alteradas nas pretas. */
export function RootKeyboard({ root, onSelect }: RootKeyboardProps) {
  let whiteIndex = -1;
  return (
    <div className="keyboard" role="group" aria-label="Tônica">
      {NOTES.map((note) => {
        const isBlack = note.includes("#");
        if (!isBlack) whiteIndex += 1;
        const position = isBlack ? whiteIndex + 1 : whiteIndex;
        const [sharp, flat] = noteDisplay(note).split("/");
        const active = note === root;
        return (
          <button
            key={note}
            type="button"
            className={`key ${isBlack ? "key-black" : "key-white"}${active ? " is-active" : ""}`}
            style={{ "--key": position } as CSSProperties}
            aria-pressed={active}
            aria-label={`${noteDisplay(note)} — ${noteNamePt(note)}`}
            title={noteNamePt(note)}
            onClick={() => onSelect(note)}
          >
            {isBlack ? (
              <span className="key-label key-label-stacked"><span>{sharp}</span><span>{flat}</span></span>
            ) : (
              <span className="key-label">{sharp}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
