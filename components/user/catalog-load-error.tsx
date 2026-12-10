import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function CatalogLoadError({
  resource,
  message,
}: {
  resource: string
  message: string
}) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>Could not load {resource}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
