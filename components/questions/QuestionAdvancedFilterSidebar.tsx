"use client";

import { useState, type ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  BloomsLevel,
  ContentTypeFilter,
  DifficultyLevel,
  QuestionBankFilters,
  QuestionStatus,
  QuestionType,
} from "@/types/question.types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-gray-100 py-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-sm font-semibold text-gray-800"
      >
        {title}
        <ChevronDown className={cn("size-4 text-gray-400 transition-transform", open && "rotate-180")} />
      </button>
      {open ? <div className="mt-3 flex flex-col gap-2">{children}</div> : null}
    </div>
  );
}

function CheckOption({
  checked,
  onCheckedChange,
  label,
  dotColor,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label: string;
  dotColor?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} />
      {dotColor ? <span className={cn("size-2 rounded-full shrink-0", dotColor)} /> : null}
      {label}
    </label>
  );
}

interface QuestionAdvancedFilterSidebarProps {
  open: boolean;
  filters: QuestionBankFilters;
  onFiltersChange: (f: QuestionBankFilters) => void;
  onClose: () => void;
}

export function QuestionAdvancedFilterSidebar({
  open,
  filters,
  onFiltersChange,
  onClose,
}: QuestionAdvancedFilterSidebarProps) {
  const [local, setLocal] = useState<QuestionBankFilters>(filters);

  const toggle = <T extends string>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];

  const apply = () => {
    onFiltersChange({ ...local, page: 1 });
    onClose();
  };

  const reset: QuestionBankFilters = {
    ...filters,
    contentTypes: [],
    difficulty: [],
    bloomsLevel: [],
    status: [],
    questionTypes: [],
    marksMin: null,
    marksMax: null,
    isPremium: false,
    hasPassage: false,
    dateFrom: null,
    dateTo: null,
    page: 1,
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent className="w-[380px] max-w-[95vw]">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle>Advanced Filters</SheetTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setLocal(reset);
                onFiltersChange(reset);
              }}
              className="text-xs text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              Reset all
            </Button>
          </div>
        </SheetHeader>

        <SheetBody className="flex flex-col gap-0 py-0">
          {local.mode === "QUESTIONS" ? (
            <>
              <Section title="Question Scope">
                {(["question", "passage_child"] as ContentTypeFilter[]).map((v) => (
                  <CheckOption
                    key={v}
                    checked={local.contentTypes.includes(v)}
                    onCheckedChange={() =>
                      setLocal((f) => ({ ...f, contentTypes: toggle(f.contentTypes, v) }))
                    }
                    label={v === "question" ? "Standalone Questions" : "Passage Questions"}
                  />
                ))}
              </Section>

              <Section title="Question Type">
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["MCQ_SINGLE", "MCQ Single"],
                    ["MCQ_MULTIPLE", "MCQ Multiple"],
                    ["TRUE_FALSE", "True / False"],
                    ["FILL_BLANK", "Fill in Blank"],
                    ["SHORT_ANSWER", "Short Answer"],
                    ["INTEGER", "Integer"],
                  ] as [QuestionType, string][]).map(([val, label]) => (
                    <CheckOption
                      key={val}
                      checked={local.questionTypes.includes(val)}
                      onCheckedChange={() =>
                        setLocal((f) => ({ ...f, questionTypes: toggle(f.questionTypes, val) }))
                      }
                      label={label}
                    />
                  ))}
                </div>
              </Section>

              <Section title="Passage Link">
                <CheckOption
                  checked={local.hasPassage}
                  onCheckedChange={(v) => setLocal((f) => ({ ...f, hasPassage: !!v }))}
                  label="Show only passage-linked questions"
                />
              </Section>
            </>
          ) : null}

          {local.mode === "QUESTIONS" ? (
            <>
              <Section title="Difficulty">
                {([
                  { val: "EASY" as DifficultyLevel, dot: "bg-green-500", label: "Easy" },
                  { val: "MEDIUM" as DifficultyLevel, dot: "bg-amber-500", label: "Medium" },
                  { val: "HARD" as DifficultyLevel, dot: "bg-red-500", label: "Hard" },
                ]).map(({ val, dot, label }) => (
                  <CheckOption
                    key={val}
                    checked={local.difficulty.includes(val)}
                    onCheckedChange={() =>
                      setLocal((f) => ({ ...f, difficulty: toggle(f.difficulty, val) }))
                    }
                    label={label}
                    dotColor={dot}
                  />
                ))}
              </Section>

              <Section title="Bloom's Level">
                <div className="grid grid-cols-2 gap-2">
                  {(["REMEMBER", "UNDERSTAND", "APPLY", "ANALYZE", "EVALUATE", "CREATE"] as BloomsLevel[]).map((v) => (
                    <CheckOption
                      key={v}
                      checked={local.bloomsLevel.includes(v)}
                      onCheckedChange={() =>
                        setLocal((f) => ({ ...f, bloomsLevel: toggle(f.bloomsLevel, v) }))
                      }
                      label={v.charAt(0) + v.slice(1).toLowerCase()}
                    />
                  ))}
                </div>
              </Section>
            </>
          ) : null}

          <Section title="Status">
            <div className="grid grid-cols-2 gap-2">
              {(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED", "REJECTED"] as QuestionStatus[]).map((v) => (
                <CheckOption
                  key={v}
                  checked={local.status.includes(v)}
                  onCheckedChange={() =>
                    setLocal((f) => ({ ...f, status: toggle(f.status, v) }))
                  }
                  label={v.charAt(0) + v.slice(1).toLowerCase()}
                />
              ))}
            </div>
          </Section>

          {local.mode === "QUESTIONS" ? (
            <Section title="Marks Range">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={local.marksMin ?? ""}
                  onChange={(e) =>
                    setLocal((f) => ({ ...f, marksMin: e.target.value ? Number(e.target.value) : null }))
                  }
                  className="h-8 text-xs"
                />
                <span className="text-gray-400 shrink-0">—</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={local.marksMax ?? ""}
                  onChange={(e) =>
                    setLocal((f) => ({ ...f, marksMax: e.target.value ? Number(e.target.value) : null }))
                  }
                  className="h-8 text-xs"
                />
              </div>
            </Section>
          ) : null}

          <Section title="Premium">
            <CheckOption
              checked={local.isPremium}
              onCheckedChange={(v) => setLocal((f) => ({ ...f, isPremium: !!v }))}
              label="Show premium content only"
            />
          </Section>

          <Section title="Date Range">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <Label className="text-xs text-gray-500">Created From</Label>
                <Input
                  type="date"
                  value={local.dateFrom ?? ""}
                  onChange={(e) => setLocal((f) => ({ ...f, dateFrom: e.target.value || null }))}
                  className="h-8 text-xs"
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-xs text-gray-500">Created To</Label>
                <Input
                  type="date"
                  value={local.dateTo ?? ""}
                  onChange={(e) => setLocal((f) => ({ ...f, dateTo: e.target.value || null }))}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </Section>
        </SheetBody>

        <SheetFooter>
          <div className="flex w-full flex-col gap-2">
            <Button className="w-full bg-green-600 text-white hover:bg-green-700" onClick={apply}>
              Apply Filters
            </Button>
            <Button variant="ghost" className="w-full text-gray-500" onClick={() => setLocal(filters)}>
              Cancel Changes
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
