"use client";

import { LayoutGrid } from "lucide-react";
import { Button } from "../button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../sheet";

/**
 * Focused shell for taking an exam: sticky header (title, status, timer), the question area,
 * and a side panel (question palette). Below `lg` the panel opens in a Sheet instead.
 */
export function ExamLayout({
  title,
  status,
  timer,
  panel,
  panelTitle = "Question palette",
  children,
}: {
  title: string;
  /** Small live text under the title, e.g. the save status. */
  status?: React.ReactNode;
  /** The timer block, shown at the right of the header. */
  timer: React.ReactNode;
  /** Side panel content. Shown in the aside from `lg`; below that it is rendered in the Sheet while open (the aside is hidden). */
  panel: React.ReactNode;
  panelTitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{title}</h1>
            {status && <div className="text-sm text-muted">{status}</div>}
          </div>
          <div className="flex items-center gap-3">
            {timer}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="secondary" className="lg:hidden">
                  <LayoutGrid />
                  <span className="sr-only sm:not-sr-only">{panelTitle}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 max-w-full overflow-y-auto p-4">
                <SheetHeader className="p-0">
                  <SheetTitle>{panelTitle}</SheetTitle>
                  <SheetDescription className="sr-only">Jump to any question and see which are answered or flagged.</SheetDescription>
                </SheetHeader>
                <div className="lg:hidden">{panel}</div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">{children}</div>
        <aside aria-label={panelTitle} className="hidden lg:block">
          <div className="sticky top-24">{panel}</div>
        </aside>
      </main>
    </div>
  );
}
