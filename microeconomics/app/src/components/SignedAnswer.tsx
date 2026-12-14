import { useId } from "react";

interface Props {
  caption: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

// Some phone decimal keyboards omit the minus key. Keep Tab from the field
// moving directly to the submit button for physical keyboard users.
export function SignedAnswer({ caption, label, value, onChange }: Props) {
  const id = useId();
  const canFlip = value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) !== 0;
  return (
    <div className="signed-answer">
      <label htmlFor={id}>{caption}</label>
      <div>
        <button
          type="button"
          className="secondary"
          aria-label="切换答案正负号"
          aria-controls={id}
          disabled={!canFlip}
          onClick={() => onChange(value.startsWith("-") ? value.slice(1) : "-" + value)}
        >±</button>
        <input
          id={id}
          type="number"
          step="any"
          inputMode="decimal"
          aria-label={label}
          value={value}
          onChange={event => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}
