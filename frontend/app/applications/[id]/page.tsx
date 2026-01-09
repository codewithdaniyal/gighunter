"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Building,
  Briefcase,
  Calendar,
  Clock,
  Edit,
  ExternalLink,
  Globe,
  Trash2,
  History,
  AlertCircle,
  Share2,
  MessageSquare,
  Lightbulb,
  FileText,
  Tag,
  ChevronRight,
  DollarSign,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { cn, formatCurrency, formatDate, getStatusBgLight, getStatusBgDark, getDaysUntil } from "@/lib/utils"
import { STATUSES, STATUS_FLOW, type Application, type Status } from "@/types"
import { StatusBadge } from "@/components/applications/status-badge"

const statusTimeline = [
  { status: "Applied", date: null, completed: false },
  { status: "Screening", date: null, completed: false },
  { status: "Interview", date: null, completed: false },
  { status: "Technical Test", date: null, completed: false },
  { status: "Offer", date: null, completed: false },
  { status: "Accepted", date: null, completed: false },
]

export default function ApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [application, setApplication] = React.useState<Application | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [notes, setNotes] = React.useState("")
  const [interviewPrep, setInterviewPrep] = React.useState("")
  const [researchNotes, setResearchNotes] = React.useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = React.useState(false)
  const [shareDialogOpen, setShareDialogOpen] = React.useState(false)
  const [newStatus, setNewStatus] = React.useState<string>("Applied")
  const [isDeleting, setIsDeleting] = React.useState(false)

  React.useEffect(() => {
    if (!params.id) return
    fetch(`/api/applications/${params.id}`)
      .then(res => {
         if (!res.ok) throw new Error("Not found")
         return res.json()
      })
      .then(data => {
         setApplication(data)
         setNotes(data.notes || "")
         setInterviewPrep(data.interview_prep || "")
         setResearchNotes(data.research_notes || "")
         setNewStatus(data.status)
      })
      .catch(err => {
         console.error(err)
         router.push('/applications')
      })
      .finally(() => setLoading(false))
  }, [params.id, router])

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>

  if (!application) return <div className="p-8 text-center text-muted-foreground">Application not found</div>

  const currentStatusIndex = STATUS_FLOW.indexOf(application.status as Status)
  const canAdvance = currentStatusIndex < STATUS_FLOW.length - 1
  const daysUntilFollowUp = application.follow_up_date
    ? getDaysUntil(application.follow_up_date)
    : null
  const daysUntilDeadline = application.application_deadline
    ? getDaysUntil(application.application_deadline)
    : null

  const updateApplication = async (updates: Partial<Application>) => {
      try {
        const res = await fetch(`/api/applications/${application.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        })
        if (res.ok) {
            const updated = await res.json()
            setApplication(updated)
            return updated
        }
      } catch (e) {
        console.error("Failed to update", e)
      }
      return null
  }

  const handleStatusChange = async () => {
    await updateApplication({ status: newStatus as Status })
    setStatusDialogOpen(false)
  }

  const handleAdvanceStatus = async () => {
    if (canAdvance) {
      const nextStatus = STATUS_FLOW[currentStatusIndex + 1]
      await updateApplication({ status: nextStatus })
      setNewStatus(nextStatus)
    }
  }

  // Debouncing could be added here, but direct call for simplicity
  const handleSaveNotes = async (field: string, value: string) => {
    // Only update local state if needed? already handled by textarea onChange
    // This is called onChange
    // We should debouce this or only save on blur.
    // Implementing save on blur would be better UX for API
    // converting to save on blur:
    // This function will be called onBlur
    await updateApplication({ [field]: value })
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
        const res = await fetch(`/api/applications/${application.id}`, { method: 'DELETE' })
        if (res.ok) {
             router.push("/applications")
        }
    } catch (e) {
        console.error(e)
        setIsDeleting(false)
    }
  }

  const handleShare = () => {
    const shareData = {
      title: `${application.position} at ${application.company}`,
      text: `Check out my job application for ${application.position} at ${application.company}`,
      url: window.location.href,
    }
    if (navigator.share) {
      navigator.share(shareData)
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("Link copied to clipboard!")
    }
    setShareDialogOpen(false)
  }

  const renderTimeline = () => {
    return (
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted" />
        <div className="space-y-6">
          {STATUS_FLOW.map((status, index) => {
            // Simple logic: if curret status is index N, then 0..N are "completed" or "active"
            // We don't have historical dates so we just show status flow
            const isCompleted = index < currentStatusIndex
            const isCurrent = index === currentStatusIndex
            const isPast = index < currentStatusIndex

            return (
              <div key={status} className="relative flex items-start gap-4 pl-10">
                <div
                  className={cn(
                    "absolute left-0 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background transition-colors z-10",
                    isCompleted || isPast
                      ? "border-green-500 bg-green-500 text-white"
                      : isCurrent
                      ? "border-primary bg-primary text-white"
                      : "border-muted text-muted-foreground"
                  )}
                >
                  {(isCompleted || isPast) && <Clock className="h-4 w-4" />}
                  {isCurrent && !isCompleted && <Clock className="h-4 w-4" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "font-medium",
                        isCurrent ? "text-primary" : "text-foreground"
                      )}
                    >
                      {status}
                    </span>
                    {isCurrent && (
                      <Badge className={cn(getStatusBgLight(status))}>
                        Current
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link href="/applications">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold">{application.position}</h1>
              <StatusBadge status={application.status} />
            </div>
            <div className="flex items-center gap-2 mt-2 text-muted-foreground">
              <Building className="h-4 w-4" />
              <span className="font-medium">{application.company}</span>
              <span className="text-muted-foreground">•</span>
              <Globe className="h-4 w-4" />
              <span>{application.platform}</span>
            </div>

            {application.tags && application.tags.length > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <div className="flex flex-wrap gap-1">
                  {application.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 sm:flex-col lg:flex-row">
          <Button variant="outline" onClick={() => setShareDialogOpen(true)} className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
          <Link href={`/applications/${params.id}/edit`}>
            <Button variant="outline" className="gap-2 w-full">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Alerts */}
      {(daysUntilFollowUp !== null && daysUntilFollowUp !== null && daysUntilFollowUp >= 0 && daysUntilFollowUp <= 7) ||
      (daysUntilDeadline !== null && daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 7) ? (
        <div className="space-y-2">
          {daysUntilFollowUp !== null && daysUntilFollowUp >= 0 && daysUntilFollowUp <= 7 && (
            <Card className={cn(
              "border-l-4",
              daysUntilFollowUp <= 2 ? "border-l-red-500" : daysUntilFollowUp <= 4 ? "border-l-orange-500" : "border-l-yellow-500"
            )}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Calendar className={cn(
                    "h-5 w-5",
                    daysUntilFollowUp <= 2 ? "text-red-500" : daysUntilFollowUp <= 4 ? "text-orange-500" : "text-yellow-500"
                  )} />
                  <div className="flex-1">
                    <p className="font-medium">Follow-up Reminder</p>
                    <p className="text-sm text-muted-foreground">
                      {daysUntilFollowUp === 0
                        ? "Follow-up is due today!"
                        : daysUntilFollowUp === 1
                        ? "Follow-up due tomorrow"
                        : `Follow-up due in ${daysUntilFollowUp} days`}
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Mark Complete
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 7 && (
            <Card className={cn(
              "border-l-4",
              daysUntilDeadline <= 2 ? "border-l-red-500" : daysUntilDeadline <= 4 ? "border-l-orange-500" : "border-l-yellow-500"
            )}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className={cn(
                    "h-5 w-5",
                    daysUntilDeadline <= 2 ? "text-red-500" : daysUntilDeadline <= 4 ? "text-orange-500" : "text-yellow-500"
                  )} />
                  <div className="flex-1">
                    <p className="font-medium">Application Deadline</p>
                    <p className="text-sm text-muted-foreground">
                      {daysUntilDeadline === 0
                        ? "Deadline is today!"
                        : daysUntilDeadline === 1
                        ? "Deadline is tomorrow"
                        : `Deadline in ${daysUntilDeadline} days`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : null}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Details & Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Applied</p>
                    <p className="font-semibold">{formatDate(application.date_applied)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Salary Range</p>
                    <p className="font-semibold">
                      {application.salary_min
                        ? `${formatCurrency(application.salary_min)} - ${formatCurrency(application.salary_max)}`
                        : "Not specified"}
                    </p>
                    {application.salary_type && application.salary_type !== "yearly" && (
                      <p className="text-xs text-muted-foreground capitalize">
                        {application.salary_type}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Platform</p>
                    <p className="font-semibold">{application.platform}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Job URL */}
          {application.url && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Job Posting
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href={application.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary hover:underline break-all"
                >
                  {application.url}
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              </CardContent>
            </Card>
          )}

          {/* Notes Tabs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notes & Research</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="notes" className="w-full">
                <TabsList className="w-full justify-start mb-4">
                  <TabsTrigger value="notes" className="gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Notes
                  </TabsTrigger>
                  <TabsTrigger value="interview" className="gap-2">
                    <Lightbulb className="h-4 w-4" />
                    Interview Prep
                  </TabsTrigger>
                  <TabsTrigger value="research" className="gap-2">
                    <FileText className="h-4 w-4" />
                    Research
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="notes" className="mt-0">
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    onBlur={(e) => handleSaveNotes("notes", e.target.value)}
                    placeholder="Add general notes about this application..."
                    rows={6}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-right">Saved automatically on blur</p>
                </TabsContent>

                <TabsContent value="interview" className="mt-0">
                  <Textarea
                    value={interviewPrep}
                    onChange={(e) => setInterviewPrep(e.target.value)}
                    onBlur={(e) => handleSaveNotes("interview_prep", e.target.value)}
                    placeholder="Add interview preparation notes, common questions, talking points..."
                    rows={6}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-right">Saved automatically on blur</p>
                </TabsContent>

                <TabsContent value="research" className="mt-0">
                  <Textarea
                    value={researchNotes}
                    onChange={(e) => setResearchNotes(e.target.value)}
                    onBlur={(e) => handleSaveNotes("research_notes", e.target.value)}
                    placeholder="Add research notes about the company, role, industry..."
                    rows={6}
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-right">Saved automatically on blur</p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Actions & Timeline */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                className="w-full justify-between"
                onClick={() => setStatusDialogOpen(true)}
              >
                 Change Status
                 <ChevronRight className="h-4 w-4" />
              </Button>
              {canAdvance && (
                <Button
                  className="w-full justify-between"
                  onClick={handleAdvanceStatus}
                  variant="secondary"
                >
                  Advance to {STATUS_FLOW[currentStatusIndex + 1]}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Status Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4" />
                Status Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>{renderTimeline()}</CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building className="h-4 w-4" />
                Application Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Company</p>
                <p className="font-medium">{application.company}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Position</p>
                <p className="font-medium">{application.position}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Platform</p>
                <p className="font-medium">{application.platform}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Applied On</p>
                <p className="font-medium">{formatDate(application.date_applied)}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDate(application.updated_at)}</p>
              </div>
              {application.application_deadline && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground">Deadline</p>
                    <p className="font-medium text-orange-600">
                      {formatDate(application.application_deadline)}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this application for {application.position} at {application.company}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Status Update Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Application Status</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    <div className="flex items-center gap-2">
                      <Badge className={cn("w-20 justify-center", getStatusBgDark(status))}>
                        {status}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleStatusChange}>Update Status</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Application</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              Share this job application with others.
            </p>
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium">{application.position}</p>
              <p className="text-sm text-muted-foreground">{application.company}</p>
              <p className="text-xs text-muted-foreground mt-2">{application.platform}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShareDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleShare}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
