"use client";

import { useRouter } from "next/navigation";
import { AssessmentSelectPage } from "@/components/assessments/AssessmentSelectPage";

export default function SelectAssessmentsPage() {
  const router = useRouter();

  return (
    <AssessmentSelectPage
      onBack={() => router.push("/assessments")}
      onContinue={(ids) => {
        router.push(`/assessments/select/review?ids=${ids.join(",")}`);
      }}
    />
  );
}
