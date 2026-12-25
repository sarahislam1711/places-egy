import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { parseAmount, parseDecimal } from "@/lib/tool-calc";

// Inputs and result rows shared by the tool pages (24 Dec).

export const toolInput =
  "w-full rounded-xl border border-primary/50 bg-white px-4 h-12 text-base text-primary placeholder:text-primary/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

/** Whole numbers with thousands separators; accepts Arabic digits. */
export function NumberField({ label, hint, unit, value, onChange }: { label: string; hint?: string; unit?: string; value: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-base font-semibold text-primary">{label}</label>
      <div className="relative">
        <input
          id={id}
          className={`${toolInput} ${unit ? "pe-16" : ""}`}
          inputMode="numeric"
          autoComplete="off"
          value={value ? value.toLocaleString("en-US") : ""}
          onChange={(e) => onChange(parseAmount(e.target.value))}
          aria-describedby={hint ? `${id}-h` : undefined}
        />
        {unit && <span aria-hidden className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm text-primary/60">{unit}</span>}
      </div>
      {hint && <p id={`${id}-h`} className="mt-2 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** A number that can have decimals (rates, land areas). Keeps what was typed. */
export function DecimalField({ label, hint, unit, value, max = 1e9, onChange }: { label: string; hint?: string; unit?: string; value: number; max?: number; onChange: (n: number) => void }) {
  const id = useId();
  const [text, setText] = useState(String(value));
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-base font-semibold text-primary">{label}</label>
      <div className="relative">
        <input
          id={id}
          className={`${toolInput} ${unit ? "pe-16" : ""}`}
          inputMode="decimal"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            const n = parseDecimal(e.target.value);
            setText(n > max ? String(max) : e.target.value);
            onChange(Math.min(max, n));
          }}
          aria-describedby={hint ? `${id}-h` : undefined}
        />
        {unit && <span aria-hidden className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-sm text-primary/60">{unit}</span>}
      </div>
      {hint && <p id={`${id}-h`} className="mt-2 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** One choice out of a few, as pills (real radio buttons underneath). */
export function ChoiceField<T extends string | number>({ label, hint, options, value, onChange }: { label: string; hint?: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2.5 text-base font-semibold text-primary">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.value)} className="cursor-pointer">
            <input type="radio" className="peer sr-only" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span className="inline-flex min-h-11 items-center rounded-full border border-primary/20 bg-white px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className="mt-2 text-sm text-muted-foreground">{hint}</p>}
    </fieldset>
  );
}

/** Set by ToolGate until the name + phone form is sent: the button shown in the panel while its figures are covered. */
export const ResultLock = createContext<ReactNode>(null);

/** A soft bar in place of a covered figure. The figure itself is not in the page. */
const Covered = ({ className }: { className: string }) => <span aria-hidden className={`block rounded-full bg-white/15 ${className}`} />;

/** Dark result panel: one big answer, then rows. */
export function ResultPanel({ label, value, note, children }: { label: string; value: string; note?: ReactNode; children?: ReactNode }) {
  const lock = useContext(ResultLock);
  return (
    <div className="flex h-full flex-col rounded-3xl bg-primary p-7 text-white md:p-10">
      <div aria-live="polite">
        <p className="text-base text-white/75">{label}</p>
        {lock ? (
          <>
            <Covered className="mt-3 h-10 w-3/5 md:h-12" />
            {lock}
          </>
        ) : (
          <>
            <p className="mt-2 font-serif text-[2.6rem] font-bold leading-none tracking-[-0.03em] tabular-nums md:text-6xl"><bdi>{value}</bdi></p>
            {note && <p className="mt-4 text-base leading-relaxed text-white/75">{note}</p>}
          </>
        )}
      </div>
      {children && <dl className="mt-auto space-y-4 pt-8">{children}</dl>}
    </div>
  );
}

export function ResultRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  const locked = useContext(ResultLock) !== null;
  return (
    <div className={`flex flex-wrap justify-between gap-x-6 gap-y-1 ${locked ? "items-center" : "items-baseline"}`}>
      <dt className={strong ? "font-semibold text-white" : "text-white/75"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-lg font-bold" : "font-semibold"} text-white`}>{locked ? <Covered className="h-3 w-16 sm:w-24" /> : <bdi>{value}</bdi>}</dd>
    </div>
  );
}
