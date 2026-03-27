import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function QuestionCardShell({
  toolbar,
  header,
  children,
  footer,
}: {
  toolbar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card className="overflow-hidden rounded-[32px] border border-slate-200 shadow-sm shadow-slate-200/60">
      <CardContent className="p-0">
        <div className="flex flex-col gap-0">
          <div className="px-6 py-5">{toolbar}</div>
          <Separator className="bg-slate-200" />
          <div className="px-6 py-5">{header}</div>
          <div className="px-6 pb-6">{children}</div>
          {footer ? (
            <>
              <Separator className="bg-slate-200" />
              <div className="px-6 py-5">{footer}</div>
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
