import { AssessmentEditorPage } from "@/components/assessments/assessment-editor-page"
import { AuthGuard } from "@/components/shared/AuthGuard"

export default function AddUpdateAssessmentPage() {
  return (
    <AuthGuard>
      <AssessmentEditorPage />
    </AuthGuard>
  )
}
