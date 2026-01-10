"use client"

import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { CheckCircle2, XCircle, AlertCircle, Info } from "lucide-react"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        const icon = {
          default: <Info className="h-4 w-4" />,
          success: <CheckCircle2 className="h-4 w-4 text-green-500" />,
          error: <XCircle className="h-4 w-4 text-destructive" />,
          warning: <AlertCircle className="h-4 w-4 text-yellow-500" />,
        }[variant || "default"]

        return (
          <Toast key={id} variant={variant} {...props}>
            <div className="flex gap-3">
              <div className="flex items-center">
                {icon}
              </div>
              <div className="grid gap-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
              {action}
              <ToastClose />
            </div>
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
