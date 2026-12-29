"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { submitEnquiryAction } from "@/app/(site)/start-a-project/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { needsForFocus } from "@/content/assessment";
import { cn } from "@/lib/cn";
import {
  branchFields,
  emptyEnquiryDraft,
  enquirySteps,
  reviewStepIndex,
  validateEnquiryStep,
  type EnquiryDraft,
  type EnquiryFieldErrors,
  type EnquiryFormState,
  type NeedValue,
} from "@/lib/enquiry-schema";
import {
  BusinessStep,
  ContactStep,
  NeedStep,
  OutcomeStep,
  ReviewStep,
  SituationStep,
  enquiryFieldId,
} from "./steps";

const stepIntros = [
  "So we know who we are replying to.",
  "Enough to understand the business, not a company profile.",
  "What is happening now, and what it costs.",
  "Choose the areas involved. Extra questions appear only where they are useful.",
  "What success looks like, and whether there is a budget or timeline yet.",
  "One last check before it reaches us.",
];

const branchFieldKeys: string[] = Object.values(branchFields).flat();

/** The step that lists areas of need; the assessment hand-off fills it. */
const needStepIndex = enquirySteps.findIndex((entry) => entry.id === "need");

const initialState: EnquiryFormState = { status: "idle" };

export function DiscoveryForm() {
  const [state, setState] = useState<EnquiryFormState>(initialState);
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState<EnquiryDraft>(emptyEnquiryDraft);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<EnquiryFieldErrors>({});

  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef(0);
  const hasMounted = useRef(false);

  /**
   * Reading the clock during render is an unstable value under Cache
   * Components, so the mount time is taken after hydration and written into
   * the FormData on submit. A form reset cannot clear a ref.
   */
  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    if (Object.keys(errors).length > 0) summaryRef.current?.focus();
    else headingRef.current?.focus();
  }, [step, errors]);

  /**
   * Submitted from an event handler rather than an effect: validation failures
   * move the form back to the first bad step and focus the summary immediately,
   * without a second render caused by a state-in-effect round trip.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    formData.set("startedAt", String(startedAtRef.current));
    startTransition(async () => {
      const result = await submitEnquiryAction(state, formData);
      setState(result);
      if (result.status === "invalid") {
        setErrors(result.errors);
        setStep(Math.max(0, Math.min(result.firstStep, reviewStepIndex)));
      }
    });
  }

  function update<Key extends keyof EnquiryDraft>(field: Key, value: EnquiryDraft[Key]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const key = String(field);
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function toggleNeed(value: NeedValue) {
    setDraft((current) => ({
      ...current,
      needs: current.needs.includes(value)
        ? current.needs.filter((need) => need !== value)
        : [...current.needs, value],
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.needs;
      for (const key of branchFieldKeys) delete next[key];
      return next;
    });
  }

  function goToStep(target: number) {
    setErrors({});
    setStep(Math.max(0, Math.min(target, reviewStepIndex)));
  }

  function goNext() {
    const stepErrors = validateEnquiryStep(step, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});

    /* The assessment's optional hand-off arrives as `?focus=<category>`. It is
       read when the visitor first reaches “What you need”, never on mount, and
       it only fills empty selections, so their own answers always win. */
    if (step + 1 === needStepIndex && draft.needs.length === 0) {
      const focus = new URLSearchParams(window.location.search).get("focus");
      const focusNeeds = needsForFocus(focus);
      if (focusNeeds.length > 0) {
        setDraft((current) =>
          current.needs.length > 0 ? current : { ...current, needs: focusNeeds },
        );
      }
    }

    setStep((current) => Math.min(current + 1, reviewStepIndex));
  }

  function goBack() {
    setErrors({});
    setStep((current) => Math.max(current - 1, 0));
  }

  if (state.status === "ok") return <Confirmation reference={state.reference} />;

  const progress = (step + 1) / (reviewStepIndex + 1);
  const errorEntries = Object.entries(errors);
  const isReview = step === reviewStepIndex;

  let stepBody: ReactNode;
  switch (step) {
    case 0:
      stepBody = <ContactStep draft={draft} errors={errors} update={update} toggleNeed={toggleNeed} />;
      break;
    case 1:
      stepBody = <BusinessStep draft={draft} errors={errors} update={update} toggleNeed={toggleNeed} />;
      break;
    case 2:
      stepBody = (
        <SituationStep draft={draft} errors={errors} update={update} toggleNeed={toggleNeed} />
      );
      break;
    case 3:
      stepBody = <NeedStep draft={draft} errors={errors} update={update} toggleNeed={toggleNeed} />;
      break;
    case 4:
      stepBody = <OutcomeStep draft={draft} errors={errors} update={update} toggleNeed={toggleNeed} />;
      break;
    default:
      stepBody = <ReviewStep draft={draft} goToStep={goToStep} />;
  }

  return (
    <div aria-busy={pending}>
      <form
        onSubmit={handleSubmit}
        noValidate
        data-submitting={pending ? "" : undefined}
        className="relative flex flex-col gap-6"
      >
        <input type="hidden" name="payload" value={JSON.stringify(draft)} readOnly />

        {/* Not visible, not tabbable, not announced. Browsers do not autofill it. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[-9999px] top-0 h-0 w-0 overflow-hidden"
        >
          <label htmlFor="company_website">Company website</label>
          <input
            id="company_website"
            name="company_website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-label uppercase text-d-muted" aria-live="polite">
              {isReview
                ? "Review"
                : `Step ${step + 1} of ${enquirySteps.length} · ${enquirySteps[step].title}`}
            </p>
            <p className="font-mono text-label uppercase text-d-muted">{Math.round(progress * 100)}%</p>
          </div>
          <div
            role="progressbar"
            aria-label="Form progress"
            aria-valuemin={1}
            aria-valuemax={reviewStepIndex + 1}
            aria-valuenow={step + 1}
            className="mt-2 h-0.5 w-full overflow-hidden bg-d-line"
          >
            <div
              className="h-full origin-left bg-signal transition-transform duration-300 ease-brand motion-reduce:transition-none"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>

        <div
          ref={summaryRef}
          tabIndex={-1}
          aria-live="assertive"
          aria-atomic="true"
          className={cn(
            "rounded-2xl border p-4",
            errorEntries.length > 0 ? "border-danger/40 bg-d-wash" : "sr-only",
          )}
        >
          {errorEntries.length > 0 ? (
            <>
              <p className="text-small font-medium text-danger">
                {errorEntries.length === 1
                  ? "One answer needs attention."
                  : `${errorEntries.length} answers need attention.`}
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {errorEntries.map(([field, message]) => (
                  <li key={field} className="text-small">
                    {field === "_form" ? (
                      <span className="text-danger">{message}</span>
                    ) : (
                      <a
                        href={`#${enquiryFieldId(field)}`}
                        className="text-danger underline underline-offset-4"
                        onClick={(event) => {
                          event.preventDefault();
                          const element = document.getElementById(enquiryFieldId(field));
                          element?.focus();
                          element?.scrollIntoView({ block: "center" });
                        }}
                      >
                        {message}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <div key={step} className="form-step-in flex flex-col gap-5">
          <div>
            <h2 ref={headingRef} tabIndex={-1} className="text-h2 outline-none">
              {isReview ? "Review and send" : enquirySteps[step].title}
            </h2>
            <p className="mt-2 text-body text-d-muted">{stepIntros[step]}</p>
          </div>
          {stepBody}
        </div>


        {state.status === "rate-limited" ? (
          <p
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-d-line bg-d-wash p-4 text-small text-d-ink"
          >
            Too many submissions from this connection. Please wait a minute and try again. Your
            answers are still here.
          </p>
        ) : null}

        {state.status === "error" ? (
          <p
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-d-line bg-d-wash p-4 text-small text-d-ink"
          >
            Something went wrong and the enquiry was not sent. Your answers are still here; try
            again in a moment.
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step === 0 ? (
            <ButtonLink href="/" variant="quiet" className="w-full sm:w-auto">
              Back
            </ButtonLink>
          ) : (
            <Button
              type="button"
              variant="quiet"
              className="w-full sm:w-auto"
              onClick={goBack}
            >
              Back
            </Button>
          )}
          {isReview ? (
            <Button type="submit" variant="signal" className="w-full sm:w-auto" disabled={pending}>
              {pending ? (
                <>
                  <span aria-hidden className="flex items-center gap-1">
                    <span className="form-dot size-1.5 rounded-full bg-white" />
                    <span
                      className="form-dot size-1.5 rounded-full bg-white"
                      style={{ animationDelay: "120ms" }}
                    />
                    <span
                      className="form-dot size-1.5 rounded-full bg-white"
                      style={{ animationDelay: "240ms" }}
                    />
                  </span>
                  <span className="sr-only">Sending…</span>
                </>
              ) : (
                "Send enquiry"
              )}
            </Button>
          ) : (
            <Button type="button" variant="signal" className="w-full sm:w-auto" onClick={goNext}>
              Continue
            </Button>
          )}
        </div>

        <p className="text-small text-d-muted">
          Your answers are stored privately and are not shown to any other visitor. We do not add
          you to a mailing list.
        </p>
      </form>
    </div>
  );
}

function Confirmation({ reference }: { reference: string }) {
  return (
    <div className="form-step-in flex flex-col gap-4" role="status" aria-live="polite">
      <p className="font-mono text-label uppercase text-success">Enquiry received</p>
      <h2 className="text-h2">Thank you — your enquiry is with us.</h2>
      <p className="text-body text-d-muted">
        We will review what you shared and reply with a clear next step.
      </p>

      <div className="mt-2 rounded-2xl border border-d-line bg-d-wash p-4">
        <p className="font-mono text-label uppercase text-d-muted">Your reference</p>
        <p className="mt-2 font-mono text-h3">{reference}</p>
        <p className="mt-2 text-small text-d-muted">
          Keep this reference. It identifies your enquiry if you contact us again.
        </p>
      </div>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/" variant="signal" className="w-full sm:w-auto">
          Back to home
        </ButtonLink>
        <ButtonLink href="/work" variant="quiet" className="w-full sm:w-auto">
          See the work
        </ButtonLink>
      </div>
    </div>
  );
}

