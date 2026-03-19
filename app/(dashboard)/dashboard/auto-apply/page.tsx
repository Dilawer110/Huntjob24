import { redirect } from "next/navigation"

// The sidebar links to /dashboard/auto-apply; redirect to the canonical /dashboard/apply page.
export default function AutoApplyRedirectPage() {
  redirect("/dashboard/apply")
}
