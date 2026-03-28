"use client"

import { useState } from "react"
import { ArrowRight, Plus, Search, ShieldCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

const tableRows = [
  {
    name: "Question review queue",
    owner: "Content Ops",
    status: "Healthy",
    volume: "124 pending",
  },
  {
    name: "Passage imports",
    owner: "Academic Team",
    status: "Attention",
    volume: "8 blocked",
  },
  {
    name: "User provisioning",
    owner: "Admin",
    status: "Healthy",
    volume: "42 active",
  },
]

export function DesignSystemShowcase() {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="page-shell flex flex-col gap-8">
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <Card className="overflow-hidden border-transparent shadow-lg">
          <div
            className="h-full border border-primary/15 px-6 py-8 text-primary-foreground sm:px-8"
            style={{ backgroundImage: "var(--brand-gradient)" }}
          >
            <div className="flex flex-col gap-5">
              <Badge className="w-fit border-primary-foreground/15 bg-primary-foreground/12 text-primary-foreground">
                Production-ready foundation
              </Badge>
              <div className="max-w-2xl space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Clean, confident UI that scales without visual drift.
                </h1>
                <p className="max-w-xl text-sm leading-6 text-primary-foreground/80 sm:text-base">
                  Semantic tokens, restrained motion, and reusable shadcn primitives keep the
                  interface predictable for teams and clear for users.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary">
                  <Plus data-icon="inline-start" />
                  Create item
                </Button>
                <Button
                  variant="outline"
                  className="border-primary-foreground/20 bg-primary-foreground/8 text-primary-foreground hover:bg-primary-foreground/14 hover:text-primary-foreground"
                >
                  Explore patterns
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <Badge variant="secondary" className="w-fit">
              Interaction language
            </Badge>
            <CardTitle>Buttons stay clear, tactile, and predictable.</CardTitle>
            <CardDescription>
              Variants communicate priority without changing spacing, radius, or motion rules.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button>
              <ShieldCheck data-icon="inline-start" />
              Primary
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </CardContent>
        </Card>
      </section>

      <Tabs defaultValue="inputs" className="flex flex-col gap-6">
        <TabsList className="w-fit">
          <TabsTrigger value="inputs">Inputs</TabsTrigger>
          <TabsTrigger value="cards">Cards</TabsTrigger>
          <TabsTrigger value="data">Tables</TabsTrigger>
          <TabsTrigger value="overlays">Dialogs</TabsTrigger>
        </TabsList>

        <TabsContent value="inputs" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Form controls guide the next step.</CardTitle>
              <CardDescription>
                Labels and helper copy should reduce uncertainty instead of adding visual weight.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="search" className="text-sm font-medium">
                  Search
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="search" placeholder="Find questions, users, or passages" className="pl-9" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Placeholder contrast stays visible without competing with user input.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="notes" className="text-sm font-medium">
                  Notes
                </label>
                <Textarea id="notes" placeholder="Write clear helper text, instructions, or review comments." />
                <p className="text-sm text-muted-foreground">
                  Textareas resize when needed and preserve the same focus treatment as inputs.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cards" className="mt-0">
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <CardHeader>
                <Badge variant="success" className="w-fit">
                  Healthy
                </Badge>
                <CardTitle>Question quality checks</CardTitle>
                <CardDescription>
                  Subtle elevation is only used when the surface is actionable.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">
                  Surfaces remain neutral so status and primary actions carry the visual emphasis.
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm">
                  Review queue
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <Badge variant="warning" className="w-fit">
                  Needs attention
                </Badge>
                <CardTitle>Passage tagging audit</CardTitle>
                <CardDescription>
                  Supporting information stays quiet and readable.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">
                  Muted copy, soft borders, and consistent spacing reduce cognitive load on dense screens.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Badge variant="danger" className="w-fit">
                  Destructive
                </Badge>
                <CardTitle>Bulk user removal</CardTitle>
                <CardDescription>
                  Dangerous actions stay visually distinct without becoming visually loud.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="destructive" size="sm">
                  Delete selection
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="data" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Tables stay easy to scan at speed.</CardTitle>
              <CardDescription>
                Row hover states are soft, spacing is generous, and status is carried by badges.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workspace</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Volume</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableRows.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell className="text-muted-foreground">{row.owner}</TableCell>
                      <TableCell>
                        <Badge variant={row.status === "Healthy" ? "success" : "warning"}>
                          {row.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {row.volume}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overlays" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Dialogs keep decision-making focused.</CardTitle>
              <CardDescription>
                Primary and secondary actions are obvious, and close behavior stays consistent.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>Open dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm content publish</DialogTitle>
                    <DialogDescription>
                      Publish 24 reviewed questions to the live bank. This can be reversed later,
                      but the action should still feel deliberate.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="rounded-lg border border-border bg-muted/45 p-4 text-sm text-muted-foreground">
                    The dialog uses the same semantic surfaces, spacing, and focus states as the
                    rest of the system.
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => setDialogOpen(false)}>Publish questions</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
