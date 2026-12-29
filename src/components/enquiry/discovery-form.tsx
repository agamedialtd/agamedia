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
  BudgetStep,
  BusinessStep,
  ChallengeStep,
  ContactStep,
  ExtraStep,
  NeedStep,
  ReviewStep,
  SituationStep,
  TimelineStep,
  enquiryFieldId,
} from "./steps";

/**
 * The guided enquiry (29 Dec 2026). One question per screen, a number you can
 * read from across the room, and pills instead of text fields wherever the
 * answer is a choice.
 *
 * Behaviour that matters and is deliberately unchanged: the draft lives in
 * React state, so going back never loses an answer; each screen validates with
 * the same schema the server uses; a server-side failure moves the form back to
 * the first bad screen with the message our own module wrote; and the payload
 * is submitted through the existing Server Action with the honeypot and the
 * mount-time trap intact.
 */

const questions = [
  "What best describes you?",
  "What do you need help with?",
  "Tell us about your business.",
  "What is the main challenge you are trying to solve?",
  "When would you like to get started?",
  "What is your approximate budget?",
  "How can we reach you?",
  "Anything else we should know?",
];

const questionHints = [
  "So we know where you are starting from.",
  "Choose everything that applies.",
  "Two answers, and a link if you already have one.",
  "The one thing that is actually in the way.",
  "A rough answer is enough at this stage.",
  "Optional. “Not sure yet” is a real answer.",
  "We reply by email, or WhatsApp if you prefer.",
  "Optional. Stop here if there is nothing else.",
];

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
  const lastAdvance = useRef(0);
  const submittingRef = useRef(false);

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

  function submit(form: HTMLFormElement) {
    /* One submission per mount: the transition flag is set asynchronously, so a
       fast double click could otherwise fire the action twice before the button
       is disabled. */
    if (submittingRef.current) return;
    submittingRef.current = true;

    const formData = new FormData(form);
    formData.set("startedAt", String(startedAtRef.current));
    startTransition(async () => {
      const result = await submitEnquiryAction(state, formData);
      setState(result);
      submittingRef.current = result.status === "ok";
      if (result.status === "invalid") {
        setErrors(result.errors);
        setStep(Math.max(0, Math.min(result.firstStep, reviewStepIndex)));
      }
    });
  }

  /**
   * Enter in a field moves forward rather than sending a half-finished form,
   * which is the behaviour a one-question-per-screen form should have. A send
   * within 350ms of arriving on the review screen is ignored: the button that
   * replaced “Review answers” sits in the same place, so a fast double
   * activation would otherwise send an enquiry nobody meant to send (found in
   * the browser, 29 Dec 2026).
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (performance.now() - lastAdvance.current < 350) return;
    if (step < reviewStepIndex) {
      goNext();
      return;
    }
    submit(event.currentTarget);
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
      if (!current.needs) return current;
      const next = { ...current };
      delete next.needs;
      return next;
    });
  }

  function goToStep(target: number) {
    lastAdvance.current = performance.now();
    setErrors({});
    setStep(Math.max(0, Math.min(target, reviewStepIndex)));
  }

  function goNext() {
    /* A second activation inside the same 260ms — a double click on a button
       that React replaces in place — must not skip a screen or reach send. */
    const now = performance.now();
    if (now - lastAdvance.current < 260) return;
    lastAdvance.current = now;

    const stepErrors = validateEnquiryStep(step, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});

    /* The assessment's optional hand-off arrives as `?focus=<category>`. It is
       read when the visitor first reaches the needs screen, never on mount, and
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
    lastAdvance.current = performance.now();
    setErrors({});
    setStep((current) => Math.max(current - 1, 0));
  }

  if (state.status === "ok") return <Confirmation reference={state.reference} />;

  const progress = (step + 1) / (reviewStepIndex + 1);
  const errorEntries = Object.entries(errors);
  const isReview = step === reviewStepIndex;
  const stepProps = { draft, errors, update, toggleNeed };

  let stepBody: ReactNode;
  switch (step) {
    case 0:
      stepBody = <SituationStep {...stepProps} />;
      break;
    case 1:
      stepBody = <NeedStep {...stepProps} />;
      break;
    case 2:
      stepBody = <BusinessStep {...stepProps} />;
      break;
    case 3:
      stepBody = <ChallengeStep {...stepProps} />;
      break;
    case 4:
      stepBody = <TimelineStep {...stepProps} />;
      break;
    case 5:
      stepBody = <BudgetStep {...stepProps} />;
      break;
    case 6:
      stepBody = <ContactStep {...stepProps} />;
      break;
    case 7:
      stepBody = <ExtraStep {...stepProps} />;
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
          className="pointer-events-none absolute top-0 left-[-9999px] h-0 w-0 overflow-hidden"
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
          <div className="flex items-baseline justify-between gap-4">
            <p
              className="font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase"
              aria-live="polite"
            >
              {isReview ? "Review" : `Question ${step + 1} of ${enquirySteps.length}`}
            </p>
            <p className="font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase">
              {Math.round(progress * 100)}%
            </p>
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
              <p className="text-[13px] font-medium text-danger">
                {errorEntries.length === 1
                  ? "One answer needs attention."
                  : `${errorEntries.length} answers need attention.`}
              </p>
              <ul className="mt-2 flex flex-col gap-1">
                {errorEntries.map(([field, message]) => (
                  <li key={field} className="text-[13px]">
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

        <div key={step} className="form-step-in">
          <div className="flex items-start gap-4 md:gap-6">
            <p
              aria-hidden
              className="mt-1 font-mono text-[clamp(2rem,4.4vw,3rem)] leading-none font-medium tracking-[-0.04em] text-d-line"
            >
              {isReview ? "✓" : String(step + 1).padStart(2, "0")}
            </p>
            <div className="min-w-0">
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="text-[clamp(1.5rem,3.2vw,2.3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-balance outline-none"
              >
                {isReview ? "Check your answers." : questions[step]}
              </h2>
              <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-d-muted">
                {isReview
                  ? "Nothing is sent until you press send. Use Edit to change any answer."
                  : questionHints[step]}
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-8">{stepBody}</div>
        </div>

        {state.status === "rate-limited" ? (
          <p
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-d-line bg-d-wash p-4 text-[13px] text-d-ink"
          >
            Too many attempts from this connection. Please wait a minute and try again. Your answers
            are still here.
          </p>
        ) : null}

        {state.status === "error" ? (
          <p
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-d-line bg-d-wash p-4 text-[13px] text-d-ink"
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
            <Button type="button" variant="quiet" className="w-full sm:w-auto" onClick={goBack}>
              Back
            </Button>
          )}

          {isReview ? (
            <Button
              type="submit"
              variant="signal"
              className="w-full sm:w-auto"
              disabled={pending}
            >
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
              {step + 1 === reviewStepIndex ? "Review answers" : "Continue"}
            </Button>
          )}
        </div>

        <p className="text-[12px] leading-relaxed text-d-muted">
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
      <p className="font-mono text-[10px] tracking-[0.2em] text-success uppercase">
        Enquiry received
      </p>
      <h2 className="text-[clamp(1.6rem,3.2vw,2.3rem)] leading-[1.08] font-medium tracking-[-0.03em]">
        Thank you — your enquiry is with us.
      </h2>
      <p className="max-w-[52ch] text-[15px] leading-relaxed text-d-muted">
        We will read what you shared and reply by email, or on WhatsApp if you left a number, with
        the questions that matter and a clear next step.
      </p>

      <div className="mt-2 rounded-2xl border border-d-line bg-d-wash p-4">
        <p className="font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase">
          Your reference
        </p>
        <p className="mt-2 font-mono text-[20px]">{reference}</p>
        <p className="mt-2 text-[12px] text-d-muted">
          Keep this reference. It identifies your enquiry if you contact us again.
        </p>
      </div>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/work" variant="signal" className="w-full sm:w-auto">
          See the work
        </ButtonLink>
        <ButtonLink href="/" variant="quiet" className="w-full sm:w-auto">
          Back to home
        </ButtonLink>
      </div>
    </div>
  );
}

