// src/components/uebergabe-check/LikertScale.tsx
//
// Fünfstufige Antwortskala als native, sichtbare Radiobuttons. Die Gruppe
// selbst ist das umgebende <fieldset> mit der Aussage als <legend>, siehe
// check-client.tsx. Gewählt wird über die Beschriftung; die Auswahl erscheint
// flach in Petrol, ohne Verlauf und ohne Richtig-falsch-Färbung.
"use client";

import { LIKERT_SCALE, type LikertValue } from "@/lib/uebergabe-check/items";

type Props = {
  /** Eindeutiger Name der Radiogruppe, i. d. R. die Item-ID. */
  name: string;
  value: LikertValue | undefined;
  onChange: (value: LikertValue) => void;
};

export default function LikertScale({ name, value, onChange }: Props) {
  return (
    <div className="ck-choices">
      {LIKERT_SCALE.map((option) => (
        <label key={option.value} className="ck-choice">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value as LikertValue)}
          />
          {/* Bewusst ohne sichtbare Ziffer: die Zahlen verleiten dazu, in
              „Punkten“ statt in Zustimmung zu denken. */}
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
