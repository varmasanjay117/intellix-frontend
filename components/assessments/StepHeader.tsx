"use client";

type StepId = "setup" | "builder" | "publish";

const stepOrder: StepId[] = ["setup", "builder", "publish"];

const stepMeta: Record<
  StepId,
  { index: number; title: string; description: string }
> = {
  setup: {
    index: 1,
    title: "Configure your assessment",
    description:
      "Set the basic details — name, category, and scoring preferences.",
  },
  builder: {
    index: 2,
    title: "Build your questions",
    description:
      "Add, reorder, and fine-tune every question to match your evaluation criteria.",
  },
  publish: {
    index: 3,
    title: "Review & publish",
    description:
      "Preview the final assessment, adjust visibility settings, and go live.",
  },
};

interface StepHeaderProps {
  step: StepId;
  setStep: (s: StepId) => void;
  progressValue: number;
  mode?: "create" | "update";
}

export default function StepHeader({
  step,
  setStep,
  progressValue,
  mode = "create",
}: StepHeaderProps) {
  return (
    <div
      className="mx-auto w-full max-w-4xl overflow-hidden rounded-[22px] px-5 py-4"
      style={{
        background:
          "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--primary-100)) 100%)",
        boxShadow:
          "0 10px 32px -6px hsl(var(--primary-500) / 0.14), 0 4px 0 0 hsl(var(--primary-200)), inset 0 1.5px 0 rgba(255,255,255,0.85)",
      }}
    >
      {/* ── top row ── */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        {/* left: step pill + title + description */}
        <div className="space-y-1">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{
              background:
                "linear-gradient(135deg, hsl(var(--primary-100)), hsl(var(--primary-200)))",
              color: "hsl(var(--primary-700))",
              boxShadow:
                "0 2px 0 hsl(var(--primary-300) / 0.4), inset 0 1px 0 rgba(255,255,255,0.7)",
            }}
          >
            Step {stepMeta[step].index} of {stepOrder.length}
          </span>

          <h1 className="text-base font-bold tracking-tight text-foreground">
            {stepMeta[step].title}
          </h1>
          <p className="max-w-sm text-xs leading-5 text-muted-foreground">
            {stepMeta[step].description}
          </p>
        </div>

        {/* right: clay tab switcher */}
        <ClayTabs value={step} onChange={setStep} />
      </div>

      {/* ── divider ── */}
      <div
        className="my-3 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, hsl(var(--primary-300) / 0.5) 50%, transparent)",
        }}
      />

      {/* ── progress row ── */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={
                mode === "update"
                  ? {
                      background:
                        "linear-gradient(135deg, hsl(var(--success-100)), hsl(var(--success-200)))",
                      color: "hsl(var(--success-700))",
                      boxShadow:
                        "0 2px 0 hsl(var(--success-300) / 0.3), inset 0 1px 0 rgba(255,255,255,0.6)",
                    }
                  : {
                      background:
                        "linear-gradient(135deg, hsl(var(--warning-100)), hsl(var(--warning-200)))",
                      color: "hsl(var(--warning-700))",
                      boxShadow:
                        "0 2px 0 hsl(var(--warning-300) / 0.3), inset 0 1px 0 rgba(255,255,255,0.6)",
                    }
              }
            >
              {mode === "update" ? "Editing" : "New"}
            </span>
            {mode === "update"
              ? "Updating existing assessment"
              : "Creating new assessment"}
          </span>

          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums"
            style={{
              background:
                "linear-gradient(135deg, hsl(var(--primary-100)), hsl(var(--primary-200)))",
              color: "hsl(var(--primary-700))",
              boxShadow:
                "0 2px 0 hsl(var(--primary-300) / 0.35), inset 0 1px 0 rgba(255,255,255,0.7)",
            }}
          >
            {Math.round(progressValue)}%
          </span>
        </div>

        {/* clay progress track */}
        <div
          className="h-2.5 w-full overflow-hidden rounded-full"
          style={{
            background: "hsl(var(--primary-100))",
            boxShadow:
              "inset 0 2px 4px hsl(var(--primary-500) / 0.15), inset 0 1px 2px hsl(var(--primary-400) / 0.1)",
          }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{
              width: `${progressValue}%`,
              background:
                "linear-gradient(90deg, hsl(var(--primary-400)) 0%, hsl(var(--primary-600)) 60%, hsl(var(--primary-500)) 100%)",
              boxShadow:
                "inset 0 1.5px 0 rgba(255,255,255,0.4), 0 2px 8px hsl(var(--primary-500) / 0.4)",
            }}
          />
        </div>

        {/* step dots */}
        <div className="flex justify-between px-0.5">
          {stepOrder.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className="flex cursor-pointer flex-col items-center gap-1 group"
            >
              <span
                className="flex h-2 w-2 items-center justify-center rounded-full transition-all duration-300"
                style={
                  stepMeta[s].index <= stepMeta[step].index
                    ? {
                        background: "hsl(var(--primary-500))",
                        boxShadow: "0 2px 4px hsl(var(--primary-500) / 0.5)",
                        transform: s === step ? "scale(1.5)" : "scale(1)",
                      }
                    : {
                        background: "hsl(var(--primary-200))",
                      }
                }
              />
              <span
                className="text-[10px] font-semibold uppercase tracking-wide transition-colors"
                style={{
                  color:
                    s === step
                      ? "hsl(var(--primary-700))"
                      : "hsl(var(--muted-foreground))",
                }}
              >
                {s}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── clay tabs ─────────────────────────────────────────────────────────────────
function ClayTabs({
  value,
  onChange,
}: {
  value: StepId;
  onChange: (v: StepId) => void;
}) {
  const tabs: { id: StepId; label: string }[] = [
    { id: "setup", label: "Setup" },
    { id: "builder", label: "Builder" },
    { id: "publish", label: "Publish" },
  ];

  return (
    <div
      className="flex items-center gap-1 rounded-2xl p-1"
      style={{
        background:
          "linear-gradient(145deg, hsl(var(--primary-200)), hsl(var(--primary-100)))",
        boxShadow:
          "inset 0 2px 6px hsl(var(--primary-500) / 0.15), 0 3px 0 hsl(var(--primary-200) / 0.6)",
      }}
    >
      {tabs.map(({ id, label }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className="cursor-pointer rounded-xl px-3.5 py-1.5 text-[11px] font-semibold transition-all duration-200"
            style={
              active
                ? {
                    background:
                      "linear-gradient(145deg, hsl(var(--card)), hsl(var(--primary-100)))",
                    color: "hsl(var(--primary-700))",
                    boxShadow:
                      "0 3px 0 hsl(var(--primary-300) / 0.4), inset 0 1px 0 rgba(255,255,255,0.9)",
                    transform: "translateY(-1px)",
                  }
                : {
                    color: "hsl(var(--muted-foreground))",
                    background: "transparent",
                  }
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
