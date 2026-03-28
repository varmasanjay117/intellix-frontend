import { AssessmentBuilder } from "@/components/assessment-builder/assessment-builder";
import { AuthGuard } from "@/components/shared/AuthGuard";

export default function AddUpdateQuestionPage() {
  return (
    <AuthGuard>
      <AssessmentBuilder />
    </AuthGuard>
  );
}
