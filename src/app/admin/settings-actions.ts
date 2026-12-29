"use server";

import { revalidatePath } from "next/cache";
import { revalidateContent } from "@/content/repository";
import { saveHomepageSections } from "@/lib/admin/settings-mutations";
import type { AdminFormState } from "@/lib/admin/form-state";
import { requireAdminForMutation } from "@/lib/admin/session";

/**
 * The homepage switches (D146). A checkbox is either on or off; the action
 * writes both keys, expires the public cache and returns one fixed sentence.
 */
export async function setHomepageSectionsAction(
  _previous: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdminForMutation();

  try {
    await saveHomepageSections({
      testimonials: formData.get("testimonials") === "on",
      insights: formData.get("insights") === "on",
    });
    revalidateContent();
    revalidatePath("/");
    return { status: "ok", message: "Homepage sections updated." };
  } catch {
    return { status: "error", message: "The change was not saved. Try again." };
  }
}
