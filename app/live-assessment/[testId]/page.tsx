import type { Metadata } from "next";
import { LiveAssessmentWrapper } from "@/components/live-assessment/LiveAssessmentWrapper";

interface Props {
  params: Promise<{ testId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { testId } = await params;
  return {
    title: `Live Assessment #${testId}`,
    description: "Attempt this live assessment",
  };
}

export default async function LiveAssessmentPage({ params }: Props) {
  const { testId } = await params;
  const id = Number(testId);

  if (isNaN(id) || id <= 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <p className="text-sm text-danger-700">Invalid assessment link.</p>
      </div>
    );
  }

  return <LiveAssessmentWrapper testId={id} />;
}
