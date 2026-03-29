import { Suspense } from "react";

import { AuthGuard } from "@/components/shared/AuthGuard";
import { QuestionEditorPage } from "@/components/questions/QuestionEditorPage";

// useSearchParams() inside QuestionEditorPage requires a Suspense boundary.
export default function AddUpdateQuestionPage() {
  return (
    <AuthGuard>
      <Suspense>
        <QuestionEditorPage />
      </Suspense>
    </AuthGuard>
  );
}
