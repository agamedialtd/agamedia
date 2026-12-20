import { addEnquiryNote } from "@/lib/admin/enquiry-mutations";
import { requireAdminForMutation } from "@/lib/admin/session";

/**
 * The machine-facing twin of the note Server Action. A private note is only
 * ever written by an authenticated admin; an unauthenticated POST gets 401 and
 * writes nothing.
 */
export async function POST(
  request: Request,
  context: RouteContext<"/api/admin/enquiries/[id]/notes">,
) {
  const viewer = await requireAdminForMutation();
  if (!viewer) return Response.json({ ok: false, error: "unauthorised" }, { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  const note =
    body && typeof body === "object" && "note" in body && typeof body.note === "string"
      ? body.note
      : "";

  const { id } = await context.params;
  const result = await addEnquiryNote({
    enquiryId: id,
    note,
    adminId: viewer.adminId,
    now: new Date(),
  });

  if (result.ok) return Response.json({ ok: true });
  if (result.code === "invalid") {
    return Response.json({ ok: false, message: result.message }, { status: 400 });
  }
  if (result.code === "not-found") return Response.json({ ok: false }, { status: 404 });
  return Response.json({ ok: false }, { status: 500 });
}
