import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { answerLabels } from "@/lib/enquiry-answers";
import {
  activeBranches,
  engagementValues,
  industryValues,
  needOptions,
  timelineValues,
  visibleBranchFields,
  type EnquiryDraft,
  type EnquiryFieldErrors,
  type NeedValue,
} from "@/lib/enquiry-schema";

export type StepProps = {
  draft: EnquiryDraft;
  errors: EnquiryFieldErrors;
  update: <Key extends keyof EnquiryDraft>(field: Key, value: EnquiryDraft[Key]) => void;
  toggleNeed: (value: NeedValue) => void;
};

export function enquiryFieldId(field: string): string {
  return `enquiry-${field}`;
}

function BranchPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-d-line bg-d-wash p-4">
      <p className="font-mono text-label uppercase text-d-muted">{title}</p>
      <div className="mt-4 grid gap-5">{children}</div>
    </div>
  );
}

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
        label="Business email"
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
        label="WhatsApp number"
        hint="Optional. A number we can reach you on."
        value={draft.whatsapp}
        error={errors.whatsapp}
        onChange={(event) => update("whatsapp", event.target.value)}
      />
    </div>
  );
}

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
      <TextAreaField
        id={enquiryFieldId("businessDescription")}
        name="businessDescription"
        label="What the business does"
        hint="Optional. One or two sentences is enough."
        value={draft.businessDescription}
        error={errors.businessDescription}
        onChange={(event) => update("businessDescription", event.target.value)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={enquiryFieldId("businessLocation")}
          name="businessLocation"
          label="Business location"
          hint="Optional. City and country."
          value={draft.businessLocation}
          error={errors.businessLocation}
          onChange={(event) => update("businessLocation", event.target.value)}
        />
        <SelectField
          id={enquiryFieldId("industry")}
          name="industry"
          label="Industry or sector"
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
      </div>
      <TextField
        id={enquiryFieldId("targetCustomer")}
        name="targetCustomer"
        label="Who the business serves"
        hint="Optional. The customer type, not a named client."
        value={draft.targetCustomer}
        error={errors.targetCustomer}
        onChange={(event) => update("targetCustomer", event.target.value)}
      />
    </div>
  );
}

export function SituationStep({ draft, errors, update }: StepProps) {
  return (
    <div className="grid gap-5">
      <TextAreaField
        id={enquiryFieldId("challenge")}
        name="challenge"
        label="The biggest challenge affecting the business"
        hint="What is in the way, and what it costs."
        value={draft.challenge}
        error={errors.challenge}
        onChange={(event) => update("challenge", event.target.value)}
        rows={5}
      />
      <TextField
        id={enquiryFieldId("howFound")}
        name="howFound"
        label="How customers usually find the business"
        hint="Optional. Search, referrals, social, outbound, or not much yet."
        value={draft.howFound}
        error={errors.howFound}
        onChange={(event) => update("howFound", event.target.value)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={enquiryFieldId("averageSale")}
          name="averageSale"
          label="Average sale or contract value"
          hint="Optional."
          value={draft.averageSale}
          error={errors.averageSale}
          onChange={(event) => update("averageSale", event.target.value)}
        />
        <TextField
          id={enquiryFieldId("currentWebsite")}
          name="currentWebsite"
          label="Current website"
          hint="Optional. A URL, or say there isn’t one."
          value={draft.currentWebsite}
          error={errors.currentWebsite}
          onChange={(event) => update("currentWebsite", event.target.value)}
        />
      </div>
      <TextField
        id={enquiryFieldId("socialPlatforms")}
        name="socialPlatforms"
        label="Active social platforms"
        hint="Optional."
        value={draft.socialPlatforms}
        error={errors.socialPlatforms}
        onChange={(event) => update("socialPlatforms", event.target.value)}
      />
    </div>
  );
}

export function NeedStep({ draft, errors, update, toggleNeed }: StepProps) {
  const branches = activeBranches(draft.needs);

  return (
    <div className="grid gap-5">
      <fieldset
        id={enquiryFieldId("needs")}
        tabIndex={-1}
        className="flex flex-col gap-3"
        aria-describedby={errors.needs ? `${enquiryFieldId("needs")}-error` : undefined}
      >
        <legend className="text-small font-medium text-d-ink">What does the business need?</legend>
        <p className="text-small text-d-muted">
          Choose everything that applies. “I am not sure” is a valid answer.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {needOptions.map((option) => (
            <label
              key={option.value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-d-line bg-white p-3 transition-colors duration-150 ease-brand hover:border-d-ink/30 has-[:checked]:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal motion-reduce:transition-none"
            >
              <input
                type="checkbox"
                className="size-4 shrink-0 accent-signal"
                checked={draft.needs.includes(option.value)}
                onChange={() => toggleNeed(option.value)}
              />
              <span className="text-small text-d-ink">{option.label}</span>
            </label>
          ))}
        </div>
        {errors.needs ? (
          <p id={`${enquiryFieldId("needs")}-error`} className="text-small text-danger">
            {errors.needs}
          </p>
        ) : null}
      </fieldset>

      {branches.includes("website") ? (
        <BranchPanel title="About the website">
          <TextAreaField
            id={enquiryFieldId("websitePurpose")}
            name="websitePurpose"
            label="What the website needs to do"
            value={draft.websitePurpose}
            error={errors.websitePurpose}
            onChange={(event) => update("websitePurpose", event.target.value)}
          />
          <TextField
            id={enquiryFieldId("websiteReferences")}
            name="websiteReferences"
            label="Reference websites"
            hint="Optional. Sites whose feel or function you like."
            value={draft.websiteReferences}
            error={errors.websiteReferences}
            onChange={(event) => update("websiteReferences", event.target.value)}
          />
        </BranchPanel>
      ) : null}

      {branches.includes("product") ? (
        <BranchPanel title="About the product">
          <TextField
            id={enquiryFieldId("productUsers")}
            name="productUsers"
            label="Who will use it"
            value={draft.productUsers}
            error={errors.productUsers}
            onChange={(event) => update("productUsers", event.target.value)}
          />
          <TextAreaField
            id={enquiryFieldId("productPurpose")}
            name="productPurpose"
            label="What it should do"
            value={draft.productPurpose}
            error={errors.productPurpose}
            onChange={(event) => update("productPurpose", event.target.value)}
          />
          <TextField
            id={enquiryFieldId("existingSystems")}
            name="existingSystems"
            label="Existing systems it must work with"
            hint="Optional."
            value={draft.existingSystems}
            error={errors.existingSystems}
            onChange={(event) => update("existingSystems", event.target.value)}
          />
        </BranchPanel>
      ) : null}

      {branches.includes("workflow") ? (
        <BranchPanel title="About the process">
          <TextAreaField
            id={enquiryFieldId("manualProcess")}
            name="manualProcess"
            label="The current manual process"
            value={draft.manualProcess}
            error={errors.manualProcess}
            onChange={(event) => update("manualProcess", event.target.value)}
          />
          <TextField
            id={enquiryFieldId("toolsUsed")}
            name="toolsUsed"
            label="Tools currently used"
            hint="Optional. Spreadsheets, messaging apps, an existing system."
            value={draft.toolsUsed}
            error={errors.toolsUsed}
            onChange={(event) => update("toolsUsed", event.target.value)}
          />
          <TextAreaField
            id={enquiryFieldId("desiredWorkflow")}
            name="desiredWorkflow"
            label="The workflow you want instead"
            hint="Optional."
            value={draft.desiredWorkflow}
            error={errors.desiredWorkflow}
            onChange={(event) => update("desiredWorkflow", event.target.value)}
          />
        </BranchPanel>
      ) : null}

      {branches.includes("marketing") ? (
        <BranchPanel title="About the channels">
          <TextField
            id={enquiryFieldId("marketingChannels")}
            name="marketingChannels"
            label="Channels you use now"
            value={draft.marketingChannels}
            error={errors.marketingChannels}
            onChange={(event) => update("marketingChannels", event.target.value)}
          />
          <TextAreaField
            id={enquiryFieldId("marketingGoal")}
            name="marketingGoal"
            label="What the marketing should achieve"
            hint="Optional."
            value={draft.marketingGoal}
            error={errors.marketingGoal}
            onChange={(event) => update("marketingGoal", event.target.value)}
          />
        </BranchPanel>
      ) : null}

      {branches.includes("other") ? (
        <BranchPanel title="Something else">
          <TextAreaField
            id={enquiryFieldId("otherNeed")}
            name="otherNeed"
            label="What you need"
            value={draft.otherNeed}
            error={errors.otherNeed}
            onChange={(event) => update("otherNeed", event.target.value)}
          />
        </BranchPanel>
      ) : null}

      <p className="text-small text-d-muted">
        Only the questions relevant to your selection appear.
      </p>
    </div>
  );
}



export function OutcomeStep({ draft, errors, update }: StepProps) {
  return (
    <div className="grid gap-5">
      <TextAreaField
        id={enquiryFieldId("goal")}
        name="goal"
        label="What are you trying to achieve?"
        value={draft.goal}
        error={errors.goal}
        onChange={(event) => update("goal", event.target.value)}
        rows={5}
      />
      <TextAreaField
        id={enquiryFieldId("success")}
        name="success"
        label="What result would make this successful?"
        hint="Optional. A number, a behaviour, or something that stops happening."
        value={draft.success}
        error={errors.success}
        onChange={(event) => update("success", event.target.value)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          id={enquiryFieldId("timeline")}
          name="timeline"
          label="How quickly do you need to see progress?"
          value={draft.timeline}
          error={errors.timeline}
          onChange={(event) => update("timeline", event.target.value)}
        >
          <option value="">Choose a timeline</option>
          {timelineValues.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </SelectField>
        <SelectField
          id={enquiryFieldId("engagement")}
          name="engagement"
          label="One-time project or ongoing?"
          value={draft.engagement}
          error={errors.engagement}
          onChange={(event) => update("engagement", event.target.value)}
        >
          <option value="">Choose one option</option>
          {engagementValues.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </SelectField>
      </div>
      <TextField
        id={enquiryFieldId("budget")}
        name="budget"
        label="Approximate budget"
        hint="Optional. Any figure or range, in whatever currency you plan in. It never blocks a submission."
        value={draft.budget}
        error={errors.budget}
        onChange={(event) => update("budget", event.target.value)}
      />
      <TextAreaField
        id={enquiryFieldId("anythingElse")}
        name="anythingElse"
        label="Anything else worth knowing"
        hint="Optional."
        value={draft.anythingElse}
        error={errors.anythingElse}
        onChange={(event) => update("anythingElse", event.target.value)}
      />
    </div>
  );
}

export function ReviewStep({
  draft,
  goToStep,
}: Pick<StepProps, "draft"> & { goToStep: (step: number) => void }) {
  const needText = draft.needs
    .map((value) => needOptions.find((option) => option.value === value)?.label ?? value)
    .join(", ");

  const branchRows = visibleBranchFields(draft.needs)
    .map((field) => [answerLabels[field], draft[field]] as [string, string])
    .filter(([, value]) => value.trim().length > 0);

  const sections: Array<{ step: number; title: string; rows: Array<[string, string]> }> = [
    {
      step: 0,
      title: "Contact",
      rows: [
        ["Full name", draft.name],
        ["Email", draft.email],
        ["WhatsApp", draft.whatsapp],
      ],
    },
    {
      step: 1,
      title: "The business",
      rows: [
        ["Business name", draft.businessName],
        ["What the business does", draft.businessDescription],
        ["Location", draft.businessLocation],
        ["Industry", draft.industry],
        ["Who it serves", draft.targetCustomer],
      ],
    },
    {
      step: 2,
      title: "The situation",
      rows: [
        ["Biggest challenge", draft.challenge],
        ["How customers find it", draft.howFound],
        ["Average sale", draft.averageSale],
        ["Current website", draft.currentWebsite],
        ["Social platforms", draft.socialPlatforms],
      ],
    },
    {
      step: 3,
      title: "What you need",
      rows: [
        ["Areas of need", needText],
        ...branchRows,
      ],
    },
    {
      step: 4,
      title: "Outcome and budget",
      rows: [
        ["Goal", draft.goal],
        ["Definition of success", draft.success],
        ["Timeline", draft.timeline],
        ["Engagement", draft.engagement],
        ["Budget", draft.budget],
        ["Anything else", draft.anythingElse],
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-body text-d-muted">
        Check the summary. Nothing is sent until you press “Send enquiry”, and you can edit any
        section first.
      </p>

      {sections.map((section) => {
        const rows = section.rows.filter(([, value]) => value.trim().length > 0);
        return (
          <section key={section.title} className="border-t border-d-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-h3">{section.title}</h3>
              <Button
                type="button"
                variant="ghost"
                className="px-2"
                onClick={() => goToStep(section.step)}
              >
                Edit<span className="sr-only"> {section.title}</span>
              </Button>
            </div>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              {rows.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="font-mono text-label uppercase text-d-muted">{label}</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-small text-d-ink">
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

