"use client";

import { useEffect, useState } from "react";

type Inputs = { speed: string; duration: string; height: string; stepLength: string | null };
const defaults: Inputs = { speed: "3", duration: "60", height: "181", stepLength: null };
const storageKey = "treadmill-steps-inputs";
const fieldClass = "h-11 w-full rounded-lg border border-border bg-background px-3 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent";
const buttonClass = "min-h-10 rounded-lg border border-border px-2 text-sm font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function validNumber(value: string) {
  return value !== "" && Number.isFinite(Number(value)) && Number(value) > 0;
}

export default function StepsPage() {
  const [inputs, setInputs] = useState<Inputs>(defaults);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && [saved.speed, saved.duration, saved.height].every((value) => typeof value === "string" && validNumber(value)) && (saved.stepLength === null || (typeof saved.stepLength === "string" && validNumber(saved.stepLength)))) {
        // Defer the update until after hydration so the server and first client render agree.
        queueMicrotask(() => setInputs(saved));
      }
    } catch {
      // Storage may be unavailable or contain old, malformed data.
    }
  }, []);

  function update(next: Inputs) {
    setInputs(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The calculator still works when storage is unavailable.
    }
  }

  function change(field: keyof Inputs, value: string) {
    if (value !== "" && (!Number.isFinite(Number(value)) || Number(value) < 0)) return;
    update({ ...inputs, [field]: value });
  }

  const estimatedLength = validNumber(inputs.height) ? Number(inputs.height) * 0.415 : 0;
  const length = inputs.stepLength === null ? estimatedLength : Number(inputs.stepLength);
  const valid = validNumber(inputs.speed) && validNumber(inputs.duration) && validNumber(inputs.height) && length > 0;
  const distance = valid ? Number(inputs.speed) * Number(inputs.duration) / 60 : 0;
  const steps = valid ? Math.round(distance * 100000 / length) : 0;

  return (
    <main id="main-content" className="mx-auto w-full max-w-xl px-5 py-6 sm:px-8 sm:py-10">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-accent">A simple walking tool</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Treadmill steps</h1>
        </div>
        <button type="button" onClick={() => update(defaults)} className={`${buttonClass} px-4 text-muted`}>Reset</button>
      </div>

      <section aria-label="Your estimate" className="mb-5 rounded-xl border border-border bg-surface px-5 py-4 text-center">
        <p className="text-sm font-medium text-muted">Estimated steps</p>
        <p aria-live="polite" className="mt-1 text-4xl font-semibold tracking-tight sm:text-5xl">{valid ? steps.toLocaleString("en-GB") : "—"}</p>
        <p className="mt-1 text-sm text-muted">{valid ? `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }).format(distance)} km walked` : "Enter valid values to calculate"}</p>
      </section>

      <div className="space-y-4">
        <div>
          <label htmlFor="speed" className="mb-1.5 block text-sm font-medium">Walking speed <span className="font-normal text-muted">(km/h)</span></label>
          <input id="speed" type="number" min="0.01" step="any" inputMode="decimal" value={inputs.speed} onChange={(event) => change("speed", event.target.value)} className={fieldClass} />
          <div className="mt-2 grid grid-cols-6 gap-1.5" aria-label="Quick select speed">
            {[2, 2.5, 3, 3.5, 4, 5].map((value) => <button key={value} type="button" aria-pressed={Number(inputs.speed) === value && inputs.speed !== ""} onClick={() => change("speed", String(value))} className={`${buttonClass} ${Number(inputs.speed) === value && inputs.speed !== "" ? "border-accent bg-accent/10 text-accent" : "text-muted"}`}>{value}</button>)}
          </div>
        </div>
        <div>
          <label htmlFor="duration" className="mb-1.5 block text-sm font-medium">Duration <span className="font-normal text-muted">(minutes)</span></label>
          <input id="duration" type="number" min="0.01" step="any" inputMode="decimal" value={inputs.duration} onChange={(event) => change("duration", event.target.value)} className={fieldClass} />
          <div className="mt-2 grid grid-cols-6 gap-1.5" aria-label="Quick select duration">
            {[15, 30, 45, 60, 90, 120].map((value) => <button key={value} type="button" aria-pressed={Number(inputs.duration) === value && inputs.duration !== ""} onClick={() => change("duration", String(value))} className={`${buttonClass} ${Number(inputs.duration) === value && inputs.duration !== "" ? "border-accent bg-accent/10 text-accent" : "text-muted"}`}>{value}</button>)}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="height" className="mb-1.5 block text-sm font-medium">Height <span className="font-normal text-muted">(cm)</span></label>
            <input id="height" type="number" min="0.01" step="any" inputMode="decimal" value={inputs.height} onChange={(event) => change("height", event.target.value)} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="step-length" className="mb-1.5 block text-sm font-medium">Step length <span className="font-normal text-muted">(cm)</span></label>
            <input id="step-length" type="number" min="0.01" step="any" inputMode="decimal" value={inputs.stepLength ?? (estimatedLength ? String(Number(estimatedLength.toFixed(2))) : "")} onChange={(event) => change("stepLength", event.target.value)} className={fieldClass} />
          </div>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          {inputs.stepLength === null ? "Step length is estimated as height × 0.415." : <button type="button" onClick={() => update({ ...inputs, stepLength: null })} className="font-medium text-accent underline underline-offset-2">Use estimated step length</button>}
          {" "}Step counts are estimates; actual step length varies with walking speed.
        </p>
      </div>
    </main>
  );
}

