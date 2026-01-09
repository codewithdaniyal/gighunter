"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Building,
  Briefcase,
  DollarSign,
  Calendar,
  Check,
  Save,
  Plus,
  Eye,
  FileText,
  MessageSquare,
  Lightbulb,
  Tags,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { TagInput } from "@/components/tag-input"
import { cn } from "@/lib/utils"
import { PLATFORMS, STATUSES, CURRENCIES, SALARY_TYPES, COMMON_TAGS } from "@/types"

const steps = [
  { id: 1, name: "Basic Info", icon: Building, fields: ["company", "position", "platform", "url"] },
  { id: 2, name: "Compensation", icon: DollarSign, fields: ["salary_min", "salary_max", "currency", "salary_type"] },
  { id: 3, name: "Details", icon: Briefcase, fields: ["status", "date_applied", "follow_up_date", "application_deadline"] },
  { id: 4, name: "Notes", icon: FileText, fields: ["notes", "interview_prep", "research_notes", "tags"] },
]

export default function NewApplicationPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = React.useState(1)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [formData, setFormData] = React.useState({
    company: "",
    position: "",
    platform: "LinkedIn" as typeof PLATFORMS[number],
    url: "",
    salary_min: "",
    salary_max: "",
    currency: "USD",
    salary_type: "yearly" as typeof SALARY_TYPES[number],
    status: "Applied" as typeof STATUSES[number],
    date_applied: new Date().toISOString().split("T")[0],
    follow_up_date: "",
    application_deadline: "",
    notes: "",
    interview_prep: "",
    research_notes: "",
    tags: [] as string[],
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const updateFormData = (field: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}

    switch (step) {
      case 1:
        if (!formData.company.trim()) newErrors.company = "Company name is required"
        if (!formData.position.trim()) newErrors.position = "Position is required"
        if (!formData.platform) newErrors.platform = "Platform is required"
        if (formData.url && !/^https?:\/\//.test(formData.url)) {
          newErrors.url = "Please enter a valid URL (starting with http:// or https://)"
        }
        break
      case 2:
        if (formData.salary_min && isNaN(Number(formData.salary_min))) {
          newErrors.salary_min = "Please enter a valid number"
        }
        if (formData.salary_max && isNaN(Number(formData.salary_max))) {
          newErrors.salary_max = "Please enter a valid number"
        }
        if (formData.salary_min && formData.salary_max && Number(formData.salary_min) > Number(formData.salary_max)) {
          newErrors.salary_max = "Maximum salary must be greater than minimum"
        }
        break
      case 3:
        if (!formData.date_applied) newErrors.date_applied = "Date applied is required"
        if (formData.follow_up_date && formData.date_applied && formData.follow_up_date < formData.date_applied) {
          newErrors.follow_up_date = "Follow-up date cannot be before application date"
        }
        if (formData.application_deadline && formData.date_applied && formData.application_deadline < formData.date_applied) {
          newErrors.application_deadline = "Deadline cannot be before application date"
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length))
    }
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleSubmit = async (action: "save_view" | "save_add" | "save_draft" = "save_view") => {
    // Ensure minimal required fields are present even for drafts
    if (!formData.company || !formData.position) {
      const newErrors: Record<string, string> = {}
      if (!formData.company) newErrors.company = "Company name is required"
      if (!formData.position) newErrors.position = "Position is required"
      setErrors(newErrors)
      setCurrentStep(1)
      return
    }

    if (action !== "save_draft" && !validateStep(currentStep)) return

    setIsSubmitting(true)

    const payload = {
      ...formData,
      salary_min: formData.salary_min ? Number(formData.salary_min) : null,
      salary_max: formData.salary_max ? Number(formData.salary_max) : null,
    }

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error("Failed to create application")
      }

      const newApplication = await response.json()
      console.log("Application created:", newApplication)

      if (action === "save_add") {
        setFormData({
            company: "",
            position: "",
            platform: "LinkedIn",
            url: "",
            salary_min: "",
            salary_max: "",
            currency: "USD",
            salary_type: "yearly",
            status: "Applied",
            date_applied: new Date().toISOString().split("T")[0],
            follow_up_date: "",
            application_deadline: "",
            notes: "",
            interview_prep: "",
            research_notes: "",
            tags: [],
        })
        setCurrentStep(1)
      } else if (action === "save_view") {
        router.push(`/applications/${newApplication.id}`)
      } else {
        router.push("/applications")
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      // Ideally show a toast notification here
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentStepData = steps[currentStep - 1]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/applications">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Add New Application</h1>
          <p className="text-muted-foreground mt-1">
            Track a new job application
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const StepIcon = step.icon
              const isActive = currentStep === step.id
              const isCompleted = currentStep > step.id

              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center gap-2 relative">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 z-10",
                        isActive
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                          : isCompleted
                          ? "bg-green-500 text-white"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <StepIcon className="h-5 w-5" />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-xs font-medium hidden sm:block absolute -bottom-6 w-24 text-center",
                        isActive ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        "flex-1 h-1 mx-2 rounded transition-colors duration-300 relative top-[-20px]",
                        currentStep > step.id ? "bg-green-500" : "bg-muted"
                      )}
                    />
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Form Step */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(currentStepData.icon, { className: "h-5 w-5 text-primary" })}
            Step {currentStep}: {currentStepData.name}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Enter the basic information about the job"}
            {currentStep === 2 && "Provide salary and compensation details"}
            {currentStep === 3 && "Set status and important dates"}
            {currentStep === 4 && "Add notes, interview prep, and tags"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="company">Company Name *</Label>
                    <Input
                      id="company"
                      placeholder="e.g., Google, Meta, Startup Inc"
                      value={formData.company}
                      onChange={(e) => updateFormData("company", e.target.value)}
                      error={errors.company}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="position">Position *</Label>
                    <Input
                      id="position"
                      placeholder="e.g., Senior Software Engineer"
                      value={formData.position}
                      onChange={(e) => updateFormData("position", e.target.value)}
                      error={errors.position}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="platform">Platform</Label>
                  <Select
                    value={formData.platform}
                    onValueChange={(value) => updateFormData("platform", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map((platform) => (
                        <SelectItem key={platform} value={platform}>
                          {platform}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="url">Job Posting URL</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://linkedin.com/jobs/..."
                    value={formData.url}
                    onChange={(e) => updateFormData("url", e.target.value)}
                    error={errors.url}
                  />
                  {formData.url && !errors.url && (
                    <p className="text-xs text-muted-foreground">
                      You can reference this link later
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Compensation */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="salary_min">Minimum Salary</Label>
                    <Input
                      id="salary_min"
                      type="number"
                      placeholder="e.g., 80000"
                      value={formData.salary_min}
                      onChange={(e) => updateFormData("salary_min", e.target.value)}
                      error={errors.salary_min}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salary_max">Maximum Salary</Label>
                    <Input
                      id="salary_max"
                      type="number"
                      placeholder="e.g., 120000"
                      value={formData.salary_max}
                      onChange={(e) => updateFormData("salary_max", e.target.value)}
                      error={errors.salary_max}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salary_type">Salary Type</Label>
                    <Select
                      value={formData.salary_type}
                      onValueChange={(value) => updateFormData("salary_type", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SALARY_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => updateFormData("currency", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    <strong>Tip:</strong> If the salary is a range, enter both minimum and maximum.
                    If it&apos;s a fixed salary, enter the same value in both fields.
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Details */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => updateFormData("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    You can change the status anytime later
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="date_applied">Date Applied *</Label>
                    <Input
                      id="date_applied"
                      type="date"
                      value={formData.date_applied}
                      onChange={(e) => updateFormData("date_applied", e.target.value)}
                      error={errors.date_applied}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="follow_up_date">Follow-up Date</Label>
                    <Input
                      id="follow_up_date"
                      type="date"
                      value={formData.follow_up_date}
                      onChange={(e) => updateFormData("follow_up_date", e.target.value)}
                      error={errors.follow_up_date}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="application_deadline">Application Deadline</Label>
                  <Input
                    id="application_deadline"
                    type="date"
                    value={formData.application_deadline}
                    onChange={(e) => updateFormData("application_deadline", e.target.value)}
                    error={errors.application_deadline}
                  />
                  <p className="text-xs text-muted-foreground">
                    Set a reminder if there&apos;s a deadline for this application
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Notes */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="notes" className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    General Notes
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any notes about this application, company, or role..."
                    value={formData.notes}
                    onChange={(e) => updateFormData("notes", e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="interview_prep" className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    Interview Prep
                  </Label>
                  <Textarea
                    id="interview_prep"
                    placeholder="Research notes, company info, common interview questions..."
                    value={formData.interview_prep}
                    onChange={(e) => updateFormData("interview_prep", e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="research_notes" className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Research Notes
                  </Label>
                  <Textarea
                    id="research_notes"
                    placeholder="Notes about the company, products, culture, salary info..."
                    value={formData.research_notes}
                    onChange={(e) => updateFormData("research_notes", e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Tags className="h-4 w-4" />
                    Tags
                  </Label>
                  <TagInput
                    value={formData.tags}
                    onChange={(tags) => updateFormData("tags", tags)}
                    suggestions={COMMON_TAGS}
                    placeholder="Add tags..."
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant="ghost"
            onClick={() => handleSubmit("save_draft")}
            disabled={isSubmitting}
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </Button>

          <Button
            variant="outline"
            onClick={() => handleSubmit("save_add")}
            disabled={isSubmitting}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Save & Add Another
          </Button>

          {currentStep < steps.length ? (
            <Button onClick={handleNext} className="gap-2">
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() => handleSubmit("save_view")}
              loading={isSubmitting}
              className="gap-2"
            >
              <Check className="h-4 w-4" />
              Save & View
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
