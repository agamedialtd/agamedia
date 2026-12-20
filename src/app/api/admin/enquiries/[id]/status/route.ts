import { changeEnquiryStatus } from "@/lib/admin/enquiry-mutations";
import { requireAdminForMutation } from "@/lib/admin/session";

/**
 * The machine-facing twin of the status Server Action (D73, D81). It exists so
 * a forged POST can be answered with the status code the acceptance asks for:
 * 401 without a session, never a redirect and never a 200. Both paths call the
 * same mutation, so there is one set of rules.
 */
export async function POST(
  request: Request,
  context: RouteContext<"/api/admin/enquiries/[id]/status">,
) {
  const viewer = await requireAdminForMutation();
  if (!viewer) return Response.json({ ok: false, error: "unauthorised" }, { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  const status =
    body && typeof body === "object" && "status" in body && typeof body.status === "string"
      ? body.status
      : "";

  const { id } = await context.params;
  const result = await changeEnquiryStatus({
    enquiryId: id,
    toStatus: status,
    adminId: viewer.adminId,
    now: new Date(),
  });

  if (result.ok) return Response.json({ ok: true, status: result.status });
  if (result.code === "invalid") return Response.json({ ok: false }, { status: 400 });
  if (result.code === "not-found") return Response.json({ ok: false }, { status: 404 });
  return Response.json({ ok: false }, { status: 500 });
}
