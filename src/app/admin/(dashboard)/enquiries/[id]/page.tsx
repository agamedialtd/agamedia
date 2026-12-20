import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminPanel } from "@/components/admin/admin-ui";
import { ArchiveForm } from "@/components/admin/archive-form";
import { NoteForm } from "@/components/admin/note-form";
import { StatusForm } from "@/components/admin/status-form";
import { Tag } from "@/components/ui/tag";
import type { EnquiryAnswerView, EnquiryRecord } from "@/lib/admin/enquiries";
import { getEnquiry } from "@/lib/admin/enquiries";
import { statusDescriptions, statusLabels, statusTone } from "@/lib/admin/enquiry-pipeline";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/dates";
import { answerLabels } from "@/lib/enquiry-answers";
import { needOptions } from "@/lib/enquiry-schema";

export const metadata = {
  title: "Enquiry",
  robots: { index: false, follow: false },
};

const needLabels = new Map<string, string>(
  needOptions.map((option) => [option.value, option.label]),
);

function ContactItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-label uppercase text-muted">{label}</dt>
      <dd className="mt-1.5 text-small break-words text-ink">{children}</dd>
    </div>
  );
}

/** The need list is stored as a JSON array of stable values, so it is labelled here. */
function AnswerValue({ item }: { item: EnquiryAnswerView }) {
  if (item.answerType === "multi_choice") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(item.answer);
    } catch {
      parsed = null;
    }

    if (Array.isArray(parsed)) {
      return (
        <ul className="flex flex-wrap gap-1.5">
          {parsed.map((value) => {
            const key = String(value);
            return (
              <li key={key}>
                <Tag>{needLabels.get(key) ?? key}</Tag>
              </li>
            );
          })}
        </ul>
      );
    }
  }

  return <p className="text-small whitespace-pre-line text-ink">{item.answer}</p>;
}

function AnswerList({ answers }: { answers: EnquiryAnswerView[] }) {
  if (answers.length === 0) {
    return <p className="text-small text-muted">No supplementary answers were stored.</p>;
  }

  return (
    <dl className="flex flex-col gap-5">
      {answers.map((item) => (
        <div key={item.questionKey}>
          <dt className="text-small font-medium text-ink">
            {answerLabels[item.questionKey] ?? item.questionKey}
          </dt>
          <dd className="mt-1.5">
            <AnswerValue item={item} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function DetailFallback() {
  return (
    <div aria-hidden className="mt-6 rounded-md border border-line bg-paper p-6">
      <div className="h-4 w-40 rounded-xs bg-paper-2" />
      <div className="mt-4 h-8 w-64 rounded-xs bg-paper-2" />
      <div className="mt-8 h-px w-full bg-line" />
      <div className="mt-6 h-px w-2/3 bg-line" />
    </div>
  );
}

function EnquiryHeader({ record }: { record: EnquiryRecord }) {
  const { enquiry } = record;

  return (
    <header className="rounded-md border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-label uppercase text-muted">Enquiry {enquiry.reference}</p>
          <h1 className="mt-2 text-h2 text-balance">{enquiry.name}</h1>
          <p className="mt-1 text-body text-muted">{enquiry.businessName ?? "Business not given"}</p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <Tag tone={statusTone(enquiry.status)}>{statusLabels[enquiry.status]}</Tag>
          <p className="text-small text-muted">Received {formatDateTime(enquiry.createdAt)}</p>
        </div>
      </div>

      <dl className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3">
        <ContactItem label="Email">
          <a href={`mailto:${enquiry.email}`} className="underline underline-offset-4">
            {enquiry.email}
          </a>
        </ContactItem>
        <ContactItem label="WhatsApp">{enquiry.whatsapp ?? "Not given"}</ContactItem>
        <ContactItem label="Location">{enquiry.businessLocation ?? "Not given"}</ContactItem>
        <ContactItem label="Industry">{enquiry.industry ?? "Not given"}</ContactItem>
        <ContactItem label="Primary service">
          {enquiry.enquiryType
            ? (needLabels.get(enquiry.enquiryType) ?? enquiry.enquiryType)
            : "Not set"}
        </ContactItem>
        <ContactItem label="Budget">{enquiry.budget ?? "Not given"}</ContactItem>
        <ContactItem label="Timeline">{enquiry.timeline ?? "Not given"}</ContactItem>
        <ContactItem label="Source">{enquiry.source}</ContactItem>
        <ContactItem label="Last updated">{formatDateTime(enquiry.updatedAt)}</ContactItem>
      </dl>
    </header>
  );
}

async function DetailBody({ params }: { params: PageProps<"/admin/enquiries/[id]">["params"] }) {
  const { id } = await params;
  await requireAdmin();

  const record = await getEnquiry(id);
  if (!record) notFound();

  const { enquiry, answers, notes, events } = record;

  return (
    <div className="mt-6 flex flex-col gap-6">
      <EnquiryHeader record={record} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <AdminPanel title="What they told us">
            <dl className="flex flex-col gap-5">
              <div>
                <dt className="text-small font-medium text-ink">Main challenge</dt>
                <dd className="mt-1.5 text-small whitespace-pre-line text-ink">
                  {enquiry.mainChallenge ?? "Not given"}
                </dd>
              </div>
              <div>
                <dt className="text-small font-medium text-ink">Desired outcome</dt>
                <dd className="mt-1.5 text-small whitespace-pre-line text-ink">
                  {enquiry.desiredOutcome ?? "Not given"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-line pt-6">
              <AnswerList answers={answers} />
            </div>
          </AdminPanel>

          <AdminPanel
            title="Private notes"
            description="Only visible in this area. Notes are never part of a public payload."
          >
            <NoteForm enquiryId={enquiry.id} />

            <div className="mt-6 border-t border-line pt-6">
              {notes.length === 0 ? (
                <p className="text-small text-muted">No notes yet.</p>
              ) : (
                <ul className="flex flex-col gap-5">
                  {notes.map((note) => (
                    <li key={note.id}>
                      <p className="text-small whitespace-pre-line text-ink">{note.note}</p>
                      <p className="mt-1.5 font-mono text-label uppercase text-muted">
                        {note.adminName ?? "Unknown admin"} · {formatDateTime(note.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </AdminPanel>
        </div>

        <div className="flex flex-col gap-6">
          <AdminPanel title="Pipeline" description={statusDescriptions[enquiry.status]}>
            <StatusForm enquiryId={enquiry.id} status={enquiry.status} />
          </AdminPanel>

          <AdminPanel title="Status history" description="Who changed the status, and when.">
            {events.length === 0 ? (
              <p className="text-small text-muted">No status changes yet.</p>
            ) : (
              <ol className="flex flex-col gap-4">
                {events.map((event) => (
                  <li key={event.id}>
                    <p className="text-small text-ink">
                      {event.fromStatus ? statusLabels[event.fromStatus] : "Created"} →{" "}
                      <span className="font-medium">{statusLabels[event.toStatus]}</span>
                    </p>
                    <p className="mt-1 font-mono text-label uppercase text-muted">
                      {event.adminName ?? "Unknown admin"} · {formatDateTime(event.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </AdminPanel>

          <AdminPanel
            title="Archive"
            description="Archiving keeps the record and removes it from the working list."
          >
            <ArchiveForm enquiryId={enquiry.id} />
          </AdminPanel>
        </div>
      </div>
    </div>
  );
}

export default function EnquiryDetailPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  return (
    <>
      <Link
        href="/admin/enquiries"
        className="inline-flex min-h-11 items-center text-small text-muted underline underline-offset-4 hover:text-ink"
      >
        ← All enquiries
      </Link>

      <Suspense fallback={<DetailFallback />}>
        <DetailBody params={params} />
      </Suspense>
    </>
  );
}
