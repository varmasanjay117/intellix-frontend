"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { BookOpen, Library, Link2, Plus, Save } from "lucide-react"
import { toast } from "sonner"

import { CreateQuestionBar } from "@/components/assessment-builder/create-question-bar"
import { PassageEditor } from "@/components/assessment-builder/passage-editor"
import { QuestionEditor } from "@/components/assessment-builder/question-editor"
import { QuestionSidebar } from "@/components/assessment-builder/question-sidebar"
import { useAssessmentBuilderStore } from "@/components/assessment-builder/lib/store"
import type {
  AssessmentItem,
  AssessmentPassage,
  AssessmentQuestion,
} from "@/components/assessment-builder/lib/types"
import {
  createQuestionByType,
  passageToPayload,
  questionToPayload,
} from "@/components/assessment-builder/lib/utils"
import { questionApi } from "@/api/question.api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RichTextEditor } from "@/components/shared/RichTextEditor/RichTextEditor"
import { ImageUpload } from "@/components/shared/ImageUpload"
import {
  useGetAllPassages,
  useGetAllQuestions,
  useGetCoursesForFilter,
  useGetLevelsForFilter,
  useGetTopicsForFilter,
  useSaveAssessmentContent,
} from "@/services/question.service"
import {
  useCreateFullTest,
  useGetFullTest,
  useUpdateFullTest,
} from "@/services/test.service"
import type {
  Passage,
  Question,
  QuestionBankFilters,
} from "@/types/question.types"
import type {
  SaveFullTestInput,
  SectionType,
  TestStatus,
  TestType,
  TestVisibility,
} from "@/types/test.types"

type StepId = "setup" | "builder" | "publish"

type SetupForm = {
  title: string
  duration: number
  totalMarks: number | null
  totalQuestions: number | null
  type: TestType
  instructions: string
  videoUrl: string
  visibility: TestVisibility
  status: TestStatus
  passingMarks: number | null
  maxAttempts: number
  language: string
  tags: string
  thumbnailUrl: string
  shuffleQuestions: boolean
  shuffleOptions: boolean
  showResult: boolean
  showSolution: boolean
  allowReview: boolean
  negativeMarking: boolean
  startTime: string
  endTime: string
}

type SetupErrors = Partial<Record<
  "title" | "duration" | "language" | "instructions" | "totalMarks" | "passingMarks" | "totalQuestions" | "maxAttempts" | "videoUrl",
  string
>>

type SectionForm = {
  name: string
  description: string
  type: SectionType
  questionsToAttempt: number | null
  duration: number | null
}

const stepOrder: StepId[] = ["setup", "builder", "publish"]

const stepMeta: Record<
  StepId,
  { index: number; title: string; description: string }
> = {
  setup: {
    index: 1,
    title: "Setup Assessment",
    description:
      "Define the foundational structure, metadata, and basic rules for your new curated assessment.",
  },
  builder: {
    index: 2,
    title: "Build Assessment",
    description: "Add standalone questions, passages, and question-bank content.",
  },
  publish: {
    index: 3,
    title: "Publish Assessment",
    description: "Review section breakdown, mappings, and release settings.",
  },
}

const defaultFilters: QuestionBankFilters = {
  mode: "QUESTIONS",
  search: "",
  typeFilter: null,
  cId: null,
  lId: null,
  tId: null,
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
  view: "grid",
  page: 1,
  limit: 8,
}

const defaultSetup: SetupForm = {
  title: "",
  duration: 60,
  totalMarks: null,
  totalQuestions: null,
  type: "PRACTICE",
  instructions: "",
  videoUrl: "",
  visibility: "PUBLIC",
  status: "DRAFT",
  passingMarks: null,
  maxAttempts: 1,
  language: "en",
  tags: "",
  thumbnailUrl: "",
  shuffleQuestions: false,
  shuffleOptions: false,
  showResult: true,
  showSolution: true,
  allowReview: true,
  negativeMarking: false,
  startTime: "",
  endTime: "",
}

const defaultSection: SectionForm = {
  name: "Main Section",
  description: "",
  type: "FIXED",
  questionsToAttempt: null,
  duration: null,
}

function stripHtmlContent(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

function questionFromApi(question: Question): AssessmentQuestion {
  const base = {
    id: `question-${question.qId}`,
    serverId: question.qId,
    questionText: question.questionText,
    explanation: question.explanation ?? "",
    hint: question.hint ?? "",
    type: question.type as AssessmentQuestion["type"],
    difficulty: question.difficulty,
    bloomsLevel: question.bloomsLevel ?? null,
    marks: question.marks,
    negativeMarks: question.negativeMarks,
    timeLimit: question.timeLimit ?? null,
    tags: question.tags ?? [],
    language: question.language ?? "en",
    source: question.source ?? "",
    status: question.status,
    isPremium: question.isPremium,
  } as const

  switch (question.type) {
    case "MCQ_SINGLE":
      return {
        ...base,
        type: "MCQ_SINGLE",
        options: (question.options ?? []).map((option) => ({ id: option.id, text: option.text })),
        correctAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      }
    case "MCQ_MULTIPLE":
      return {
        ...base,
        type: "MCQ_MULTIPLE",
        options: (question.options ?? []).map((option) => ({ id: option.id, text: option.text })),
        correctAnswer: Array.isArray(question.correctAnswer) ? question.correctAnswer : [],
      }
    case "TRUE_FALSE":
      return {
        ...base,
        type: "TRUE_FALSE",
        correctAnswer: question.correctAnswer === "false" ? "false" : "true",
      }
    case "FILL_BLANK":
      return {
        ...base,
        type: "FILL_BLANK",
        correctAnswer: Array.isArray(question.correctAnswer)
          ? question.correctAnswer
          : question.correctAnswer
            ? [question.correctAnswer]
            : [],
        options: (question.options ?? []).map((option) => ({ id: option.id, text: option.text })),
      }
    case "SHORT_ANSWER":
      return {
        ...base,
        type: "SHORT_ANSWER",
        correctAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      }
    case "INTEGER":
      return {
        ...base,
        type: "INTEGER",
        correctAnswer: typeof question.correctAnswer === "string" ? question.correctAnswer : "",
      }
    default:
      return createQuestionByType("MCQ_SINGLE", 1)
  }
}

function passageFromApi(passage: Passage): AssessmentPassage {
  return {
    id: `passage-${passage.pId}`,
    serverId: passage.pId,
    title: passage.title ?? "",
    content: passage.content,
    totalMarks: passage.totalMarks ?? null,
    language: passage.language,
    source: passage.source ?? "",
    status: passage.status,
    isPremium: passage.isPremium,
    questions: (passage.questions ?? []).map(questionFromApi),
  }
}

function getQuestionCount(items: AssessmentItem[]) {
  return items.reduce((count, item) => {
    if (item.kind === "QUESTION") return count + 1
    return count + item.passage.questions.length
  }, 0)
}

function getTotalMarks(items: AssessmentItem[]) {
  return items.reduce((total, item) => {
    if (item.kind === "QUESTION") return total + item.question.marks
    return (
      total +
      (item.passage.totalMarks ??
        item.passage.questions.reduce((sum, question) => sum + question.marks, 0))
    )
  }, 0)
}

function validateQuestion(question: AssessmentQuestion, indexLabel: string) {
  if (!stripHtmlContent(question.questionText)) return `${indexLabel}: question text is required.`
  if (!stripHtmlContent(question.explanation)) return `${indexLabel}: explanation is required.`

  switch (question.type) {
    case "MCQ_SINGLE": {
      const filledOptions = question.options.filter((option) => option.text.trim())
      if (filledOptions.length < 2) return `${indexLabel}: single MCQ needs at least 2 options.`
      if (!question.correctAnswer) return `${indexLabel}: select one correct option.`
      return null
    }
    case "MCQ_MULTIPLE": {
      const filledOptions = question.options.filter((option) => option.text.trim())
      if (filledOptions.length < 2) return `${indexLabel}: multiple MCQ needs at least 2 options.`
      if (question.correctAnswer.length < 2)
        return `${indexLabel}: select at least 2 correct options.`
      return null
    }
    case "TRUE_FALSE":
      return question.correctAnswer ? null : `${indexLabel}: true/false needs a correct answer.`
    case "FILL_BLANK":
      return question.correctAnswer.some((answer) => answer.trim())
        ? null
        : `${indexLabel}: fill blank needs at least one answer.`
    case "SHORT_ANSWER":
    case "INTEGER":
      return question.correctAnswer.trim() ? null : `${indexLabel}: answer is required.`
  }
}

function validatePassage(passage: AssessmentPassage, index: number) {
  if (!stripHtmlContent(passage.content)) return `Passage ${index + 1}: content is required.`
  if (!passage.questions.length) return `Passage ${index + 1}: add at least one child question.`
  for (const [questionIndex, question] of passage.questions.entries()) {
    const error = validateQuestion(question, `Passage ${index + 1} Question ${questionIndex + 1}`)
    if (error) return error
  }
  return null
}

function getErrorMessage(error: unknown, fallback: string) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
    (error instanceof Error ? error.message : fallback)
  )
}

function buildMaps(cId: number | null, lId: number | null, tId: number | null) {
  const maps: SaveFullTestInput["maps"] = []
  if (cId) maps.push({ targetType: "COURSE", cId })
  if (lId) maps.push({ targetType: "LEVEL", lId })
  if (tId) maps.push({ targetType: "TOPIC", tId })
  return maps
}

function toInputDateTime(value?: string | null) {
  if (!value) return ""
  const date = new Date(value)
  const offset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - offset * 60_000)
  return local.toISOString().slice(0, 16)
}

function toIsoDateTime(value: string) {
  if (!value) return null
  return new Date(value).toISOString()
}

function validateSetupFields(setup: SetupForm): SetupErrors {
  const errors: SetupErrors = {}

  if (!setup.title.trim()) errors.title = "Assessment title is required."
  if (!setup.duration || setup.duration < 1) errors.duration = "Duration must be at least 1 minute."
  if (!setup.language.trim()) errors.language = "Language is required."
  if (!stripHtmlContent(setup.instructions)) {
    errors.instructions = "Instructions are required."
  }
  if (setup.totalMarks == null || setup.totalMarks < 1) {
    errors.totalMarks = "Total marks must be at least 1."
  }
  if (setup.passingMarks != null && setup.passingMarks < 0) {
    errors.passingMarks = "Passing marks cannot be negative."
  }
  if (
    setup.totalMarks != null &&
    setup.passingMarks != null &&
    setup.passingMarks > setup.totalMarks
  ) {
    errors.passingMarks = "Passing marks cannot exceed total marks."
  }
  if (setup.totalQuestions == null || setup.totalQuestions < 1) {
    errors.totalQuestions = "Total questions must be at least 1."
  }
  if (!setup.maxAttempts || setup.maxAttempts < 1) {
    errors.maxAttempts = "Max attempts must be at least 1."
  }
  if (setup.videoUrl.trim()) {
    try {
      new URL(setup.videoUrl)
    } catch {
      errors.videoUrl = "Enter a valid video URL."
    }
  }

  return errors
}

function QuestionBankDialog({
  open,
  onOpenChange,
  onAddQuestion,
  onAddPassage,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddQuestion: (question: AssessmentQuestion) => void
  onAddPassage: (passage: AssessmentPassage) => void
}) {
  const [tab, setTab] = useState<"QUESTIONS" | "PASSAGES">("QUESTIONS")
  const [search, setSearch] = useState("")
  const filters = useMemo<QuestionBankFilters>(
    () => ({
      ...defaultFilters,
      mode: tab,
      search,
    }),
    [search, tab]
  )

  const questionsQuery = useGetAllQuestions(filters)
  const passagesQuery = useGetAllPassages(filters)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Add from question bank</DialogTitle>
          <DialogDescription>
            Pick standalone questions or full passages and add them into this assessment.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Tabs value={tab} onValueChange={(value) => setTab(value as "QUESTIONS" | "PASSAGES")}>
            <TabsList>
              <TabsTrigger value="QUESTIONS">Questions</TabsTrigger>
              <TabsTrigger value="PASSAGES">Passages</TabsTrigger>
            </TabsList>
          </Tabs>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${tab === "QUESTIONS" ? "questions" : "passages"}`}
          />
          <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
            {tab === "QUESTIONS"
              ? (questionsQuery.data?.data ?? []).map((question) => (
                  <Card key={question.qId}>
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit">
                        {question.type}
                      </Badge>
                      <CardTitle className="text-base">
                        {stripHtmlContent(question.questionText) || "Untitled question"}
                      </CardTitle>
                      <CardDescription>
                        {question.difficulty} • {question.marks} mark{question.marks !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => {
                          onAddQuestion(questionFromApi(question))
                          onOpenChange(false)
                        }}
                      >
                        Add
                      </Button>
                    </CardContent>
                  </Card>
                ))
              : (passagesQuery.data?.data ?? []).map((passage) => (
                  <Card key={passage.pId}>
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit">
                        Passage
                      </Badge>
                      <CardTitle className="text-base">
                        {passage.title || stripHtmlContent(passage.content) || "Untitled passage"}
                      </CardTitle>
                      <CardDescription>
                        {passage.childCount ?? 0} question{(passage.childCount ?? 0) !== 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={async () => {
                          const response = await questionApi.getPassageById(passage.pId)
                          onAddPassage(passageFromApi(response.data.data))
                          onOpenChange(false)
                        }}
                      >
                        Add
                      </Button>
                    </CardContent>
                  </Card>
                ))}
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function AssessmentEditorPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get("mode") ?? "create"
  const testId = Number(searchParams.get("testId") ?? 0)

  const [step, setStep] = useState<StepId>("setup")
  const [setup, setSetup] = useState<SetupForm>(defaultSetup)
  const [setupErrors, setSetupErrors] = useState<SetupErrors>({})
  const [section, setSection] = useState<SectionForm>(defaultSection)
  const [cId, setCId] = useState<number | null>(null)
  const [lId, setLId] = useState<number | null>(null)
  const [tId, setTId] = useState<number | null>(null)
  const [questionBankOpen, setQuestionBankOpen] = useState(false)
  const [initialized, setInitialized] = useState(false)

  const items = useAssessmentBuilderStore((state) => state.items)
  const selected = useAssessmentBuilderStore((state) => state.selected)
  const addQuestion = useAssessmentBuilderStore((state) => state.addQuestion)
  const addPassage = useAssessmentBuilderStore((state) => state.addPassage)
  const addQuestionToPassage = useAssessmentBuilderStore((state) => state.addQuestionToPassage)
  const updatePassage = useAssessmentBuilderStore((state) => state.updatePassage)
  const selectNode = useAssessmentBuilderStore((state) => state.selectNode)
  const replaceBuilderState = useAssessmentBuilderStore((state) => state.replaceBuilderState)

  const fullTestQuery = useGetFullTest(testId, mode === "update" && !!testId)
  const saveContentMutation = useSaveAssessmentContent()
  const createTestMutation = useCreateFullTest()
  const updateTestMutation = useUpdateFullTest()

  const coursesQuery = useGetCoursesForFilter()
  const levelsQuery = useGetLevelsForFilter(cId)
  const topicsQuery = useGetTopicsForFilter(lId)

  useEffect(() => {
    if (initialized) return

    if (mode === "update" && fullTestQuery.data) {
      const fullTest = fullTestQuery.data
      setSetup({
        title: fullTest.title,
        duration: fullTest.duration,
        totalMarks: fullTest.totalMarks,
        totalQuestions: fullTest.totalQuestions,
        type: fullTest.type,
        instructions: fullTest.instructions ?? "",
        videoUrl: fullTest.videoUrl ?? "",
        visibility: fullTest.visibility,
        status: fullTest.status,
        passingMarks: fullTest.passingMarks ?? null,
        maxAttempts: fullTest.maxAttempts,
        language: fullTest.language,
        tags: (fullTest.tags ?? []).join(", "),
        thumbnailUrl: fullTest.thumbnailUrl ?? "",
        shuffleQuestions: fullTest.shuffleQuestions,
        shuffleOptions: fullTest.shuffleOptions,
        showResult: fullTest.showResult,
        showSolution: fullTest.showSolution,
        allowReview: fullTest.allowReview,
        negativeMarking: fullTest.negativeMarking,
        startTime: toInputDateTime(fullTest.startTime),
        endTime: toInputDateTime(fullTest.endTime),
      })

      setCId(fullTest.maps.find((map) => map.targetType === "COURSE")?.cId ?? null)
      setLId(fullTest.maps.find((map) => map.targetType === "LEVEL")?.lId ?? null)
      setTId(fullTest.maps.find((map) => map.targetType === "TOPIC")?.tId ?? null)

      const firstSection = fullTest.sections[0]
      if (firstSection) {
        setSection({
          name: firstSection.name,
          description: firstSection.description ?? "",
          type: firstSection.type,
          questionsToAttempt: firstSection.questionsToAttempt ?? null,
          duration: firstSection.duration ?? null,
        })

        const nextItems: AssessmentItem[] = firstSection.questions
          .filter(Boolean)
          .map((item) => {
            if (item?.type === "QUESTION" && item.question) {
              const question = questionFromApi(item.question)
              return { id: question.id, kind: "QUESTION" as const, question }
            }

            if (item?.type === "PASSAGE" && item.passage) {
              const passage = passageFromApi(item.passage)
              return { id: passage.id, kind: "PASSAGE" as const, passage }
            }

            return null
          })
          .filter(Boolean) as AssessmentItem[]

        replaceBuilderState(nextItems, nextItems[0]?.kind === "QUESTION"
          ? { kind: "QUESTION", questionId: nextItems[0].question.id }
          : nextItems[0]?.kind === "PASSAGE"
            ? { kind: "PASSAGE", passageId: nextItems[0].passage.id }
            : null)
      } else {
        replaceBuilderState([], null)
      }

      setInitialized(true)
      return
    }

    if (mode !== "update") {
      if (typeof window !== "undefined") {
        const saved = window.sessionStorage.getItem("assessment-setup-draft")
        if (saved) {
          try {
            const draft = JSON.parse(saved) as {
              setup?: SetupForm
              section?: SectionForm
              cId?: number | null
              lId?: number | null
              tId?: number | null
            }
            if (draft.setup) setSetup(draft.setup)
            if (draft.section) setSection(draft.section)
            setCId(draft.cId ?? null)
            setLId(draft.lId ?? null)
            setTId(draft.tId ?? null)
          } catch {
            window.sessionStorage.removeItem("assessment-setup-draft")
          }
        }
      }
      replaceBuilderState([], null)
      setInitialized(true)
    }
  }, [fullTestQuery.data, initialized, mode, replaceBuilderState])

  const standaloneQuestions = items
    .filter((item): item is Extract<AssessmentItem, { kind: "QUESTION" }> => item.kind === "QUESTION")
    .map((item) => item.question)
  const passages = items
    .filter((item): item is Extract<AssessmentItem, { kind: "PASSAGE" }> => item.kind === "PASSAGE")
    .map((item) => item.passage)

  const totalQuestions = getQuestionCount(items)
  const totalMarks = getTotalMarks(items)
  const tagList = useMemo(
    () =>
      setup.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    [setup.tags]
  )
  const progressValue = useMemo(
    () => ((stepMeta[step].index - 1) / (stepOrder.length - 1)) * 100,
    [step]
  )

  const removeTag = (target: string) => {
    setSetup((current) => ({
      ...current,
      tags: current.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag && tag !== target)
        .join(", "),
    }))
  }

  const goToBuilderStep = () => {
    const errors = validateSetupFields(setup)
    setSetupErrors(errors)
    if (Object.keys(errors).length > 0) return
    setStep("builder")
  }

  const saveSetupDraft = () => {
    const errors = validateSetupFields(setup)
    setSetupErrors(errors)

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        "assessment-setup-draft",
        JSON.stringify({ setup, section, cId, lId, tId })
      )
    }

    toast.success("Assessment setup saved as draft.")
  }

  const selectedContent = useMemo(() => {
    if (!selected) return null

    if (selected.kind === "QUESTION") {
      const question = standaloneQuestions.find((item) => item.id === selected.questionId)
      return question ? <QuestionEditor question={question} /> : null
    }

    if (selected.kind === "PASSAGE") {
      const passage = passages.find((item) => item.id === selected.passageId)
      return passage ? (
        <PassageEditor
          passage={passage}
          onChange={(next) => updatePassage(passage.id, () => next)}
          onAddQuestion={() => addQuestionToPassage(passage.id)}
        />
      ) : null
    }

    const passage = passages.find((item) => item.id === selected.passageId)
    const questionIndex = passage?.questions.findIndex((item) => item.id === selected.questionId) ?? -1
    const question = passage?.questions[questionIndex]
    return passage && question ? (
      <QuestionEditor question={question} passageId={passage.id} index={questionIndex} />
    ) : null
  }, [addQuestionToPassage, passages, selected, standaloneQuestions, updatePassage])

  const addBankQuestion = (question: AssessmentQuestion) => {
    if (selected?.kind === "PASSAGE" || selected?.kind === "PASSAGE_QUESTION") {
      const passageId = selected.passageId
      updatePassage(passageId, (passage) => ({
        ...passage,
        questions: [...passage.questions, question],
      }))
      selectNode({ kind: "PASSAGE_QUESTION", passageId, questionId: question.id })
      return
    }

    replaceBuilderState(
      [...items, { id: question.id, kind: "QUESTION", question }],
      { kind: "QUESTION", questionId: question.id }
    )
  }

  const addBankPassage = (passage: AssessmentPassage) => {
    replaceBuilderState(
      [...items, { id: passage.id, kind: "PASSAGE", passage }],
      { kind: "PASSAGE", passageId: passage.id }
    )
  }

  const validateSetup = () => {
    if (!setup.title.trim()) return "Title is required."
    if (!setup.duration || setup.duration < 1) return "Duration must be at least 1 minute."
    if (!setup.maxAttempts || setup.maxAttempts < 1) return "Max attempts must be at least 1."
    if (setup.type === "LIVE" && (!setup.startTime || !setup.endTime)) {
      return "LIVE assessments require both start and end time."
    }
    if (!items.length) return "Add at least one question or passage."

    for (const [index, question] of standaloneQuestions.entries()) {
      const error = validateQuestion(question, `Question ${index + 1}`)
      if (error) return error
    }

    for (const [index, passage] of passages.entries()) {
      const error = validatePassage(passage, index)
      if (error) return error
    }

    if (section.type === "OPTIONAL") {
      if (!section.questionsToAttempt || section.questionsToAttempt >= totalQuestions) {
        return "Optional section requires questions to attempt less than total questions."
      }
    }

    return null
  }

  const handleSubmit = async (nextStatus: TestStatus) => {
    const validationError = validateSetup()
    if (validationError) {
      toast.error(validationError)
      return
    }

    try {
      const savedContent = await saveContentMutation.mutateAsync({
        lId,
        tId,
        standaloneQuestions: standaloneQuestions.map((question) => ({
          qId: question.serverId ?? null,
          ...questionToPayload(question),
        })),
        passages: passages.map((passage) => ({
          pId: passage.serverId ?? null,
          ...passageToPayload(passage),
          questions: passage.questions.map((question) => ({
            qId: question.serverId ?? null,
            ...questionToPayload(question),
          })),
        })),
      })

      const savedStandaloneQuestions = savedContent.data.data.standaloneQuestions
      const savedPassages = savedContent.data.data.passages

      let questionIndex = 0
      let passageIndex = 0

      const sectionQuestions = items.map((item, index) => {
        if (item.kind === "QUESTION") {
          const saved = savedStandaloneQuestions[questionIndex++]
          return {
            qId: saved.qId,
            sequenceNo: index + 1,
            marksOverride: null,
            negativeMarksOverride: null,
          }
        }

        const saved = savedPassages[passageIndex++]
        return {
          pId: saved.pId,
          sequenceNo: index + 1,
          marksOverride: null,
          negativeMarksOverride: null,
        }
      })

      const payload: SaveFullTestInput = {
        title: setup.title.trim(),
        description: null,
        instructions: setup.instructions || null,
        thumbnailUrl: setup.thumbnailUrl || null,
        videoUrl: setup.videoUrl || null,
        type: setup.type,
        status: nextStatus,
        visibility: setup.visibility,
        duration: setup.duration,
        startTime: toIsoDateTime(setup.startTime),
        endTime: toIsoDateTime(setup.endTime),
        totalMarks,
        passingMarks: setup.passingMarks,
        totalQuestions,
        negativeMarking: setup.negativeMarking,
        shuffleQuestions: setup.shuffleQuestions,
        shuffleOptions: setup.shuffleOptions,
        showResult: setup.showResult,
        showSolution: setup.showSolution,
        allowReview: setup.allowReview,
        maxAttempts: setup.maxAttempts,
        language: setup.language,
        tags: setup.tags
          ? setup.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [],
        isPremium: setup.visibility === "PREMIUM",
        maps: buildMaps(cId, lId, tId),
        sections: [
          {
            name: section.name.trim() || "Main Section",
            description: section.description || null,
            sequenceNo: 1,
            type: section.type,
            totalQuestionsInSection: totalQuestions,
            questionsToAttempt: section.type === "OPTIONAL" ? section.questionsToAttempt : null,
            duration: section.duration,
            totalMarks,
            negativeMarking: setup.negativeMarking,
            questions: sectionQuestions,
          },
        ],
      }

      if (mode === "update" && testId) {
        await updateTestMutation.mutateAsync({ testId, data: payload })
      } else {
        await createTestMutation.mutateAsync(payload)
      }

      toast.success(mode === "update" ? "Assessment updated." : "Assessment created.")
      router.push("/assessments")
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save assessment."))
    }
  }

  const busy =
    fullTestQuery.isLoading ||
    saveContentMutation.isPending ||
    createTestMutation.isPending ||
    updateTestMutation.isPending

  return (
    <div className="page-shell flex flex-col gap-6">
      <QuestionBankDialog
        open={questionBankOpen}
        onOpenChange={setQuestionBankOpen}
        onAddQuestion={addBankQuestion}
        onAddPassage={addBankPassage}
      />

      <div className="rounded-xl border border-border/60 bg-card/90 p-6 shadow-xs">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Step {stepMeta[step].index} of {stepOrder.length}
              </p>
              <div>
                <h1 className="text-xl font-semibold tracking-tight lg:text-2xl">
                  {stepMeta[step].title}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                  {stepMeta[step].description}
                </p>
              </div>
            </div>
            <Tabs value={step} onValueChange={(value) => setStep(value as StepId)}>
              <TabsList>
                <TabsTrigger value="setup">Setup</TabsTrigger>
                <TabsTrigger value="builder">Builder</TabsTrigger>
                <TabsTrigger value="publish">Publish</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>
                {mode === "update" ? "Update existing assessment" : "Create a new assessment"}
              </span>
              <span>{Math.round(progressValue)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-200"
                style={{ width: `${progressValue}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {step === "setup" ? (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
          <div className="space-y-8">
            <Card className="border-border/60 shadow-xs">
              <CardHeader className="gap-1.5 pb-4">
                <CardTitle className="text-base font-semibold">Core Details</CardTitle>
                <CardDescription>
                  Define the primary identity and timing for this curated assessment.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Label htmlFor="assessment-title" className="text-xs font-medium text-muted-foreground">
                    Assessment Title
                  </Label>
                  <Input
                    id="assessment-title"
                    className="mt-2"
                    value={setup.title}
                    onChange={(e) => {
                      setSetup((s) => ({ ...s, title: e.target.value }))
                      setSetupErrors((current) => ({ ...current, title: undefined }))
                    }}
                    placeholder="e.g., Advanced Macroeconomics - Spring 2024 Final"
                  />
                  {setupErrors.title ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.title}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="assessment-duration" className="text-xs font-medium text-muted-foreground">
                    Duration (minutes)
                  </Label>
                  <div className="relative mt-2">
                    <Input
                      id="assessment-duration"
                      type="number"
                      value={setup.duration}
                      onChange={(e) => {
                        setSetup((s) => ({ ...s, duration: Number(e.target.value) || 0 }))
                        setSetupErrors((current) => ({ ...current, duration: undefined }))
                      }}
                      className="pr-16"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium tracking-wide text-muted-foreground">
                      MINS
                    </span>
                  </div>
                  {setupErrors.duration ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.duration}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="assessment-language" className="text-xs font-medium text-muted-foreground">
                    Language
                  </Label>
                  <Select
                    value={setup.language}
                    onValueChange={(value) => {
                      setSetup((s) => ({ ...s, language: value }))
                      setSetupErrors((current) => ({ ...current, language: undefined }))
                    }}
                  >
                    <SelectTrigger id="assessment-language" className="mt-2">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="en-US">English (US)</SelectItem>
                        <SelectItem value="en-GB">English (UK)</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {setupErrors.language ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.language}</p>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-xs">
              <CardHeader className="gap-1.5 pb-4">
                <CardTitle className="text-base font-semibold">Instructions</CardTitle>
                <CardDescription>
                  Provide clear candidate guidance before they begin.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">
                    Assessment Instructions
                  </Label>
                  <RichTextEditor
                    value={setup.instructions}
                    onChange={(value) => {
                      setSetup((s) => ({ ...s, instructions: value }))
                      setSetupErrors((current) => ({ ...current, instructions: undefined }))
                    }}
                    placeholder="Enter detailed candidate instructions..."
                    minHeight={220}
                    className="mt-2"
                  />
                  {setupErrors.instructions ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.instructions}</p>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-xs">
              <CardHeader className="gap-1.5 pb-4">
                <CardTitle className="text-base font-semibold">Assessment Metrics</CardTitle>
                <CardDescription>
                  Capture the scoring and attempt structure before moving into question composition.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <div>
                  <Label htmlFor="assessment-total-marks" className="text-xs font-medium text-muted-foreground">
                    Total Marks
                  </Label>
                  <Input
                    id="assessment-total-marks"
                    className="mt-2"
                    type="number"
                    value={setup.totalMarks ?? ""}
                    onChange={(e) => {
                      setSetup((s) => ({
                        ...s,
                        totalMarks: e.target.value ? Number(e.target.value) : null,
                      }))
                      setSetupErrors((current) => ({ ...current, totalMarks: undefined }))
                    }}
                  />
                  {setupErrors.totalMarks ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.totalMarks}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="assessment-passing-marks" className="text-xs font-medium text-muted-foreground">
                    Passing Marks
                  </Label>
                  <Input
                    id="assessment-passing-marks"
                    className="mt-2"
                    type="number"
                    value={setup.passingMarks ?? ""}
                    onChange={(e) => {
                      setSetup((s) => ({
                        ...s,
                        passingMarks: e.target.value ? Number(e.target.value) : null,
                      }))
                      setSetupErrors((current) => ({ ...current, passingMarks: undefined }))
                    }}
                  />
                  {setupErrors.passingMarks ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.passingMarks}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="assessment-total-questions" className="text-xs font-medium text-muted-foreground">
                    Total Questions
                  </Label>
                  <Input
                    id="assessment-total-questions"
                    className="mt-2"
                    type="number"
                    value={setup.totalQuestions ?? ""}
                    onChange={(e) => {
                      setSetup((s) => ({
                        ...s,
                        totalQuestions: e.target.value ? Number(e.target.value) : null,
                      }))
                      setSetupErrors((current) => ({ ...current, totalQuestions: undefined }))
                    }}
                  />
                  {setupErrors.totalQuestions ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.totalQuestions}</p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="assessment-max-attempts" className="text-xs font-medium text-muted-foreground">
                    Max Attempts
                  </Label>
                  <Input
                    id="assessment-max-attempts"
                    className="mt-2"
                    type="number"
                    value={setup.maxAttempts}
                    onChange={(e) => {
                      setSetup((s) => ({ ...s, maxAttempts: Number(e.target.value) || 1 }))
                      setSetupErrors((current) => ({ ...current, maxAttempts: undefined }))
                    }}
                  />
                  {setupErrors.maxAttempts ? (
                    <p className="mt-1 text-xs text-destructive">{setupErrors.maxAttempts}</p>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border-border/60 shadow-xs">
                <CardHeader className="gap-1.5 pb-4">
                  <CardTitle className="text-base font-semibold">Thumbnail</CardTitle>
                  <CardDescription>
                    Add a visual cover for the assessment card and detail page.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ImageUpload
                    label="Cover Image"
                    value={setup.thumbnailUrl}
                    onChange={(url) =>
                      setSetup((current) => ({
                        ...current,
                        thumbnailUrl: url,
                      }))
                    }
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Recommended: 1280×720, JPG or PNG.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-xs">
                <CardHeader className="gap-1.5 pb-4">
                  <CardTitle className="text-base font-semibold">Intro Video and Tags</CardTitle>
                  <CardDescription>
                    Add optional media and lightweight metadata for discovery.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <Label htmlFor="assessment-video-url" className="text-xs font-medium text-muted-foreground">
                      Intro Video Link (Optional)
                    </Label>
                    <div className="relative mt-2">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        <Link2 className="size-4" />
                      </span>
                      <Input
                        id="assessment-video-url"
                        className="pl-9"
                        value={setup.videoUrl}
                        onChange={(e) => {
                          setSetup((s) => ({ ...s, videoUrl: e.target.value }))
                          setSetupErrors((current) => ({ ...current, videoUrl: undefined }))
                        }}
                        placeholder="YouTube / Vimeo URL"
                      />
                    </div>
                    {setupErrors.videoUrl ? (
                      <p className="mt-1 text-xs text-destructive">{setupErrors.videoUrl}</p>
                    ) : null}
                    <div className="mt-2 flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSetup((s) => ({ ...s, videoUrl: "" }))
                          setSetupErrors((current) => ({ ...current, videoUrl: undefined }))
                        }}
                      >
                        Set video as none
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="assessment-tags" className="text-xs font-medium text-muted-foreground">
                      Tags
                    </Label>
                    <Input
                      id="assessment-tags"
                      className="mt-2"
                      value={setup.tags}
                      onChange={(e) => setSetup((s) => ({ ...s, tags: e.target.value }))}
                      placeholder="Add tags (press enter)"
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(tagList.length ? tagList : ["midterm", "economics", "spring-2024"]).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="gap-2 rounded-md px-2.5 py-1 font-medium"
                        >
                          <span>{tag}</span>
                          {tagList.length ? (
                            <button
                              type="button"
                              className="text-muted-foreground transition-colors hover:text-foreground"
                              onClick={() => removeTag(tag)}
                            >
                              ×
                            </button>
                          ) : null}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-border/60 shadow-xs">
                <CardHeader className="gap-1.5 pb-4">
                  <CardTitle className="text-base font-semibold">Additional Configuration</CardTitle>
                  <CardDescription>
                    Choose delivery mode, review state, and access level.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Test Type</Label>
                    <Select value={setup.type} onValueChange={(value) => setSetup((s) => ({ ...s, type: value as TestType }))}>
                      <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {["PRACTICE","MOCK","SECTIONAL","PREVIOUS_YEAR","CUSTOM","LIVE"].map((value) => (
                            <SelectItem key={value} value={value}>{value}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                    <Select value={setup.status} onValueChange={(value) => setSetup((s) => ({ ...s, status: value as TestStatus }))}>
                      <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {["DRAFT","REVIEW","PUBLISHED","ARCHIVED"].map((value) => (
                            <SelectItem key={value} value={value}>{value}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Visibility</Label>
                    <Select value={setup.visibility} onValueChange={(value) => setSetup((s) => ({ ...s, visibility: value as TestVisibility }))}>
                      <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {["PUBLIC","PREMIUM","PRIVATE"].map((value) => (
                            <SelectItem key={value} value={value}>{value}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  {setup.type === "LIVE" ? (
                    <div className="grid gap-4">
                      <div>
                        <Label htmlFor="assessment-start-time" className="text-xs font-medium text-muted-foreground">
                          Start Time
                        </Label>
                        <Input
                          id="assessment-start-time"
                          className="mt-2"
                          type="datetime-local"
                          value={setup.startTime}
                          onChange={(e) => setSetup((s) => ({ ...s, startTime: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="assessment-end-time" className="text-xs font-medium text-muted-foreground">
                          End Time
                        </Label>
                        <Input
                          id="assessment-end-time"
                          className="mt-2"
                          type="datetime-local"
                          value={setup.endTime}
                          onChange={(e) => setSetup((s) => ({ ...s, endTime: e.target.value }))}
                        />
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-xs">
                <CardHeader className="gap-1.5 pb-4">
                  <CardTitle className="text-base font-semibold">Mappings and Defaults</CardTitle>
                  <CardDescription>
                    Connect the assessment to course, level, topic, and learner-facing behavior.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Course</Label>
                    <Select value={cId?.toString() ?? "NONE"} onValueChange={(value) => {
                      setCId(value === "NONE" ? null : Number(value))
                      setLId(null)
                      setTId(null)
                    }}>
                      <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectGroup>
                        <SelectItem value="NONE">None</SelectItem>
                        {(coursesQuery.data ?? []).map((course) => (
                          <SelectItem key={course.cId} value={course.cId.toString()}>{course.courseDisplayName}</SelectItem>
                        ))}
                      </SelectGroup></SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Level</Label>
                    <Select value={lId?.toString() ?? "NONE"} onValueChange={(value) => {
                      setLId(value === "NONE" ? null : Number(value))
                      setTId(null)
                    }} disabled={!cId}>
                      <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectGroup>
                        <SelectItem value="NONE">None</SelectItem>
                        {(levelsQuery.data ?? []).map((level) => (
                          <SelectItem key={level.lId} value={level.lId.toString()}>{level.levelDisplayName}</SelectItem>
                        ))}
                      </SelectGroup></SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Topic</Label>
                    <Select value={tId?.toString() ?? "NONE"} onValueChange={(value) => setTId(value === "NONE" ? null : Number(value))} disabled={!lId}>
                      <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectGroup>
                        <SelectItem value="NONE">None</SelectItem>
                        {(topicsQuery.data ?? []).map((topic) => (
                          <SelectItem key={topic.tId} value={topic.tId.toString()}>{topic.topicDisplayName}</SelectItem>
                        ))}
                      </SelectGroup></SelectContent>
                    </Select>
                  </div>
                  <Separator />
                  <div className="grid gap-3">
                    {[
                      ["Shuffle Questions", setup.shuffleQuestions, (checked: boolean) => setSetup((s) => ({ ...s, shuffleQuestions: checked }))],
                      ["Shuffle Options", setup.shuffleOptions, (checked: boolean) => setSetup((s) => ({ ...s, shuffleOptions: checked }))],
                      ["Show Result", setup.showResult, (checked: boolean) => setSetup((s) => ({ ...s, showResult: checked }))],
                      ["Show Solution", setup.showSolution, (checked: boolean) => setSetup((s) => ({ ...s, showSolution: checked }))],
                      ["Allow Review", setup.allowReview, (checked: boolean) => setSetup((s) => ({ ...s, allowReview: checked }))],
                    ].map(([label, checked, onChange]) => (
                      <div key={label as string} className="flex items-center justify-between rounded-xl bg-muted/35 px-3.5 py-3">
                        <div>
                          <p className="text-sm font-medium">{label as string}</p>
                          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                            {label === "Show Result" || label === "Show Solution" || label === "Allow Review"
                              ? "Learner-facing behavior after submission."
                              : "Applied when the assessment is delivered."}
                          </p>
                        </div>
                        <Switch checked={checked as boolean} onCheckedChange={onChange as (checked: boolean) => void} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-xs">
                <CardHeader className="gap-1.5 pb-4">
                  <CardTitle className="text-base font-semibold">Ready for Step 2</CardTitle>
                  <CardDescription>
                    Move to the builder once setup details are in place.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-muted/35 p-3.5">
                      <p className="text-xs font-medium text-muted-foreground">Planned Questions</p>
                      <p className="mt-1 text-sm font-semibold">{setup.totalQuestions ?? 0}</p>
                    </div>
                    <div className="rounded-xl bg-muted/35 p-3.5">
                      <p className="text-xs font-medium text-muted-foreground">Planned Marks</p>
                      <p className="mt-1 text-sm font-semibold">{setup.totalMarks ?? 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-card/90 p-4 shadow-xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                className="justify-start"
                onClick={() => router.push("/assessments")}
              >
                Cancel Assessment
              </Button>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="button" variant="secondary" onClick={saveSetupDraft}>
                  Save as Draft
                </Button>
                <Button type="button" onClick={goToBuilderStep}>
                  Next: Questions
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {step === "builder" ? (
        <div className="flex min-h-[720px] gap-6">
          <QuestionSidebar />
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Step 2 Builder
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">Compose assessment content</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" onClick={() => setQuestionBankOpen(true)}>
                    <Library data-icon="inline-start" />
                    Question Bank
                  </Button>
                  <Button variant="outline" onClick={() => addPassage()}>
                    <BookOpen data-icon="inline-start" />
                    Add Passage
                  </Button>
                  <Button variant="outline" onClick={() => addQuestion()}>
                    <Plus data-icon="inline-start" />
                    Add Question
                  </Button>
                </div>
              </div>
            </div>

            <div className="min-h-[520px] rounded-2xl border border-border bg-card p-5 shadow-sm">
              {selectedContent ?? (
                <div className="flex h-full min-h-[420px] items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
                  Select or add a question or passage to start composing the assessment.
                </div>
              )}
            </div>

            <CreateQuestionBar
              actions={
                <>
                  <Button variant="ghost" onClick={() => setStep("setup")}>
                    Back
                  </Button>
                  <Button onClick={() => setStep("publish")}>
                    Review and Publish
                  </Button>
                </>
              }
            />
          </div>
        </div>
      ) : null}

      {step === "publish" ? (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader>
              <CardTitle>Review</CardTitle>
              <CardDescription>Confirm details, breakdown, mappings, and release settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-border bg-muted/35 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Title</p>
                  <p className="mt-2 font-medium">{setup.title || "Untitled assessment"}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/35 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Type / Status</p>
                  <p className="mt-2 font-medium">{setup.type} • {setup.status}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/35 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Questions / Marks</p>
                  <p className="mt-2 font-medium">{totalQuestions} questions • {totalMarks} marks</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/35 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Visibility</p>
                  <p className="mt-2 font-medium">{setup.visibility}</p>
                </div>
              </div>

              <div className="rounded-xl border border-border p-4">
                <p className="text-sm font-semibold">Section Breakdown</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {section.name} • {section.type} • {totalQuestions} questions • {totalMarks} marks
                </p>
                {section.type === "OPTIONAL" && section.questionsToAttempt ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Students attempt {section.questionsToAttempt} questions.
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border border-border p-4">
                <p className="text-sm font-semibold">Mappings</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cId ? <Badge variant="secondary">Course #{cId}</Badge> : null}
                  {lId ? <Badge variant="secondary">Level #{lId}</Badge> : null}
                  {tId ? <Badge variant="secondary">Topic #{tId}</Badge> : null}
                  {!cId && !lId && !tId ? (
                    <span className="text-sm text-muted-foreground">No mapping selected.</span>
                  ) : null}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Publish Actions</CardTitle>
              <CardDescription>Choose the final state to save this assessment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" onClick={() => handleSubmit("DRAFT")} disabled={busy}>
                <Save data-icon="inline-start" />
                Save Draft
              </Button>
              <Button className="w-full justify-start" variant="secondary" onClick={() => handleSubmit("REVIEW")} disabled={busy}>
                Send for Review
              </Button>
              <Button className="w-full justify-start" variant="outline" onClick={() => handleSubmit("PUBLISHED")} disabled={busy}>
                Publish
              </Button>
              <Button className="w-full justify-start" variant="ghost" onClick={() => handleSubmit("ARCHIVED")} disabled={busy}>
                Archive
              </Button>
              <Button className="w-full justify-start" variant="ghost" onClick={() => setStep("builder")}>
                Back to Builder
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
