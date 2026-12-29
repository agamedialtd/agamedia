import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import {
  budgetUnknown,
  challengeLabel,
  challengeOptions,
  industryValues,
  needChoices,
  situationOptions,
  timelineValues,
  needLabel,
  type EnquiryDraft,
  type EnquiryFieldErrors,
  type NeedValue,
} from "@/lib/enquiry-schema";

/**
 * The questionnaire's screens (29 Dec 2026). Each one asks a single question
 * and answers it with pills wherever a pill is enough: a radio group for one
 * answer, a checkbox group for several, a select only for the fifteen sectors.
 * Text is limited to the places it is genuinely needed — the business name, an
 * optional website, a one-line "something else", and contact details.
 *
 * The pills are native inputs with `sr-only` controls, so arrow keys, tab order,
 * screen readers and form semantics come from the platform; the visible label
 * is the target and carries the focus ring.
 */

export type StepProps = {
  draft: EnquiryDraft;
  errors: EnquiryFieldErrors;
  update: <Key extends keyof EnquiryDraft>(field: Key, value: EnquiryDraft[Key]) => void;
  toggleNeed: (value: NeedValue) => void;
};

export function enquiryFieldId(field: string): string {
  return `enquiry-${field}`;
}

type ChoiceOption = { value: string; label: string; hint?: string };

const pill =
  "group relative flex cursor-pointer items-start gap-3 rounded-2xl border border-d-line bg-white p-4 transition-colors duration-150 ease-brand hover:border-d-ink/35 has-[:checked]:border-signal has-[:checked]:bg-signal-wash/70 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal motion-reduce:transition-none";

const dot =
  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-d-line-strong bg-white transition-colors group-has-[:checked]:border-signal group-has-[:checked]:bg-signal";

const labelText = "block text-[15px] font-medium text-d-ink";
const hintText = "mt-1 block text-[13px] leading-relaxed text-d-muted";

/** One answer at a time. */
export function ChoicePills({
  field,
  legend,
  options,
  value,
  onChange,
  error,
  columns = 1,
}: {
  field: string;
  legend: string;
  options: ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  columns?: 1 | 2;
}) {
  return (
    <fieldset
      id={enquiryFieldId(field)}
      tabIndex={-1}
      aria-describedby={error ? `${enquiryFieldId(field)}-error` : undefined}
      className="min-w-0"
    >
      <legend className="sr-only">{legend}</legend>
      <div className={cn("grid gap-2", columns === 2 && "sm:grid-cols-2")}>
        {options.map((option) => (
          <label key={option.value} className={pill}>
            <input
              type="radio"
              name={field}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span aria-hidden className={dot}>
              <span className="size-1.5 rounded-full bg-white opacity-0 transition-opacity group-has-[:checked]:opacity-100" />
            </span>
            <span className="min-w-0">
              <span className={labelText}>{option.label}</span>
              {option.hint ? <span className={hintText}>{option.hint}</span> : null}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${enquiryFieldId(field)}-error`} className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** Question one: what best describes the visitor. */
export function SituationStep({ draft, errors, update }: StepProps) {
  return (
    <ChoicePills
      field="situation"
      legend="What best describes you?"
      options={situationOptions}
      value={draft.situation}
      onChange={(value) => update("situation", value)}
      error={errors.situation}
      columns={2}
    />
  );
}

/** Question two: what they need. Several answers are allowed. */
export function NeedStep({ draft, errors, toggleNeed }: StepProps) {
  const fieldId = enquiryFieldId("needs");

  return (
    <fieldset
      id={fieldId}
      tabIndex={-1}
      aria-describedby={errors.needs ? `${fieldId}-error` : `${fieldId}-hint`}
      className="min-w-0"
    >
      <legend className="sr-only">What do you need help with?</legend>
      <p id={`${fieldId}-hint`} className="mb-3 text-[13px] text-d-muted">
        Choose everything that applies. “Not sure yet” is a valid answer.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {needChoices.map((option) => (
          <label key={option.value} className={pill}>
            <input
              type="checkbox"
              name="needs"
              value={option.value}
              className="sr-only"
              checked={draft.needs.includes(option.value)}
              onChange={() => toggleNeed(option.value)}
            />
            <span aria-hidden className={dot}>
              <span className="size-1.5 rounded-full bg-white opacity-0 transition-opacity group-has-[:checked]:opacity-100" />
            </span>
            <span className="min-w-0">
              <span className={labelText}>{option.label}</span>
              <span className={hintText}>{option.hint}</span>
            </span>
          </label>
        ))}
      </div>
      {errors.needs ? (
        <p id={`${fieldId}-error`} className="mt-3 text-[13px] text-danger">
          {errors.needs}
        </p>
      ) : null}
    </fieldset>
  );
}

/** Question three: just enough about the business. */
export function BusinessStep({ draft, errors, update }: StepProps) {
  return (
    <div className="grid gap-5">
      <TextField
        id={enquiryFieldId("businessName")}
        name="businessName"
        label="Business name"
        autoComplete="organization"
        value={draft.businessName}
        error={errors.businessName}
        onChange={(event) => update("businessName", event.target.value)}
      />
      <SelectField
        id={enquiryFieldId("industry")}
        name="industry"
        label="Industry"
        hint="Optional. Choose the closest fit."
        value={draft.industry}
        error={errors.industry}
        onChange={(event) => update("industry", event.target.value)}
      >
        <option value="">Choose the closest fit</option>
        {industryValues.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </SelectField>
      <TextField
        id={enquiryFieldId("currentWebsite")}
        name="currentWebsite"
        label="Current website"
        hint="Optional. A link, or leave it empty if there is none yet."
        value={draft.currentWebsite}
        error={errors.currentWebsite}
        onChange={(event) => update("currentWebsite", event.target.value)}
      />
    </div>
  );
}

/** Question four: the one thing that is in the way. */
export function ChallengeStep({ draft, errors, update }: StepProps) {
  return (
    <div className="grid gap-5">
      <ChoicePills
        field="challenge"
        legend="What is the main challenge?"
        options={challengeOptions}
        value={draft.challenge}
        onChange={(value) => update("challenge", value)}
        error={errors.challenge}
      />
      {draft.challenge === "something-else" ? (
        <TextField
          id={enquiryFieldId("challengeDetail")}
          name="challengeDetail"
          label="In one line, what is it?"
          value={draft.challengeDetail}
          error={errors.challengeDetail}
          onChange={(event) => update("challengeDetail", event.target.value)}
        />
      ) : null}
    </div>
  );
}

/** Question five: when they want to start. */
export function TimelineStep({ draft, errors, update }: StepProps) {
  return (
    <ChoicePills
      field="timeline"
      legend="When would you like to get started?"
      options={timelineValues.map((value) => ({ value, label: value }))}
      value={draft.timeline}
      onChange={(value) => update("timeline", value)}
      error={errors.timeline}
      columns={2}
    />
  );
}

/**
 * Question six: the budget, which is optional. No range is published anywhere
 * in the business, so the screen asks for a figure in the visitor's own terms
 * and offers "Not sure yet" as a real answer rather than inventing brackets.
 */
export function BudgetStep({ draft, errors, update }: StepProps) {
  const unsure = draft.budget === budgetUnknown;

  return (
    <div className="grid gap-4">
      <TextField
        id={enquiryFieldId("budget")}
        name="budget"
        label="Approximate budget"
        hint="Optional. A figure or range, in whatever currency you plan in."
        value={unsure ? "" : draft.budget}
        disabled={unsure}
        error={errors.budget}
        onChange={(event) => update("budget", event.target.value)}
      />
      <label className={cn(pill, "sm:max-w-[22rem]")}>
        <input
          type="checkbox"
          name="budgetUnknown"
          value={budgetUnknown}
          className="sr-only"
          checked={unsure}
          onChange={() => update("budget", unsure ? "" : budgetUnknown)}
        />
        <span aria-hidden className={dot}>
          <span className="size-1.5 rounded-full bg-white opacity-0 transition-opacity group-has-[:checked]:opacity-100" />
        </span>
        <span className="min-w-0">
          <span className={labelText}>{budgetUnknown}</span>
          <span className={hintText}>We will help you work out the scope first.</span>
        </span>
      </label>
    </div>
  );
}

/** Question seven: how to reply. */
export function ContactStep({ draft, errors, update }: StepProps) {
  return (
    <div className="grid gap-5">
      <TextField
        id={enquiryFieldId("name")}
        name="name"
        label="Full name"
        autoComplete="name"
        value={draft.name}
        error={errors.name}
        onChange={(event) => update("name", event.target.value)}
      />
      <TextField
        id={enquiryFieldId("email")}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Email"
        value={draft.email}
        error={errors.email}
        onChange={(event) => update("email", event.target.value)}
      />
      <TextField
        id={enquiryFieldId("whatsapp")}
        name="whatsapp"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        label="WhatsApp or phone"
        hint="Optional. Fastest way to reach you if email is slow."
        value={draft.whatsapp}
        error={errors.whatsapp}
        onChange={(event) => update("whatsapp", event.target.value)}
      />
    </div>
  );
}

/** Question eight: anything that did not fit the pills. */
export function ExtraStep({ draft, errors, update }: StepProps) {
  return (
    <TextAreaField
      id={enquiryFieldId("anythingElse")}
      name="anythingElse"
      label="Anything else we should know?"
      hint="Optional. A deadline, a system you already use, or the thing you are worried about."
      rows={5}
      value={draft.anythingElse}
      error={errors.anythingElse}
      onChange={(event) => update("anythingElse", event.target.value)}
    />
  );
}

/**
 * The review screen. Every group links back to its own question, so changing an
 * answer is one click and the rest of the answers are untouched.
 */
export function ReviewStep({
  draft,
  goToStep,
}: Pick<StepProps, "draft"> & { goToStep: (step: number) => void }) {
  const situation =
    situationOptions.find((option) => option.value === draft.situation)?.label ?? draft.situation;

  const groups: Array<{ step: number; title: string; rows: Array<[string, string]> }> = [
    { step: 0, title: "You", rows: [["Situation", situation]] },
    {
      step: 1,
      title: "What you need",
      rows: [["Selected", draft.needs.map((value) => needLabel(value)).join(", ")]],
    },
    {
      step: 2,
      title: "The business",
      rows: [
        ["Business", draft.businessName],
        ["Industry", draft.industry],
        ["Website", draft.currentWebsite],
      ],
    },
    {
      step: 3,
      title: "The challenge",
      rows: [
        ["Challenge", challengeLabel(draft.challenge)],
        ["Detail", draft.challengeDetail],
      ],
    },
    { step: 4, title: "Timing", rows: [["Start", draft.timeline]] },
    { step: 5, title: "Budget", rows: [["Budget", draft.budget]] },
    {
      step: 6,
      title: "Contact",
      rows: [
        ["Name", draft.name],
        ["Email", draft.email],
        ["WhatsApp", draft.whatsapp],
      ],
    },
    { step: 7, title: "Anything else", rows: [["Notes", draft.anythingElse]] },
  ];

  return (
    <div className="flex flex-col">
      {groups.map((group) => {
        const rows = group.rows.filter(([, value]) => value.trim().length > 0);
        if (rows.length === 0) return null;

        return (
          <section key={group.title} className="border-t border-d-line py-4 last:border-b">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-mono text-[10px] tracking-[0.18em] text-d-muted uppercase">
                {group.title}
              </h3>
              <button
                type="button"
                onClick={() => goToStep(group.step)}
                className="text-[13px] font-medium text-signal underline-offset-4 hover:underline"
              >
                Edit<span className="sr-only"> {group.title}</span>
              </button>
            </div>
            <dl className="mt-2 grid gap-2 sm:grid-cols-2">
              {rows.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[12px] text-d-muted">{label}</dt>
                  <dd className="mt-0.5 whitespace-pre-wrap break-words text-[15px] text-d-ink">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </div>
  );
}
