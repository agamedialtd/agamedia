"use client";

import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  assessmentProblems,
  assessmentProblemById,
  preliminaryNote,
} from "@/content/assessment";
import { serviceCategoryById } from "@/content/services";
import { assessAnswers, isAssessmentComplete, type AssessmentResult } from "@/lib/assessment";
import { cn } from "@/lib/cn";

/**
 * The public business assessment (Stage 15). It is deliberately self-contained:
 * no Server Action, no fetch, no storage. Answers live in component state for
 * the length of the visit, the result appears before any contact details are
 * requested, and the only way the visitor leaves a trace is to choose the
 * optional “Discuss this with us” hand-off into the enquiry form.
 */

type Stage = "problem" | "questions" | "result";

const problemPrompt = "What is currently holding the business back?";

const choiceCard =
  "flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-line bg-paper p-4 transition-colors duration-150 ease-brand hover:border-line-strong has-[:checked]:border-ink has-[:checked]:bg-signal-wash has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink motion-reduce:transition-none";

export function Assessment() {
  const [stage, setStage] = useState<Stage>("problem");
  const [problemId, setProblemId] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMounted = useRef(false);

  const problem = assessmentProblemById(problemId);

  /* Focus follows the question, except on first paint where the browser's
     scroll restoration should win. */
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [stage, questionIndex]);

  function chooseProblem(id: string) {
    setProblemId(id);
    setAnswers({});
    setQuestionIndex(0);
    setError("");
  }

  function chooseAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (stage === "problem") {
      if (!problem) {
        setError("Choose the statement that fits best.");
        return;
      }
      setError("");
      setQuestionIndex(0);
      setStage("questions");
      return;
    }

    if (stage === "questions" && problem) {
      const question = problem.questions[questionIndex];
      if (!question) return;
      if (!answers[question.id]) {
        setError("Choose one answer to continue.");
        return;
      }
      setError("");
      if (questionIndex + 1 < problem.questions.length) {
        setQuestionIndex(questionIndex + 1);
      } else {
        setStage("result");
      }
    }
  }

  function goBack() {
    setError("");
    if (stage === "questions") {
      if (questionIndex === 0) setStage("problem");
      else setQuestionIndex(questionIndex - 1);
    }
  }

  function restart() {
    setProblemId("");
    setAnswers({});
    setQuestionIndex(0);
    setError("");
    setStage("problem");
  }

  const result =
    stage === "result" && problem && isAssessmentComplete(problem, answers)
      ? assessAnswers({ problem: problem.id, followUps: answers })
      : null;

  if (result) {
    return <ResultView result={result} headingRef={headingRef} onRestart={restart} />;
  }

  const formStage: Stage = stage === "result" ? "problem" : stage;
  const followUpCount = problem?.questions.length ?? 0;
  const question = formStage === "questions" ? problem?.questions[questionIndex] : undefined;
  const isQuestion = question !== undefined && followUpCount > 0;
  const questionNumber = questionIndex + 1;
  const heading = formStage === "problem" ? problemPrompt : question?.prompt;
  const intro =
    formStage === "problem"
      ? "Choose the statement that fits best. Two or three follow-ups come next, and the result appears straight away."
      : "Answer from what you know today. There is no wrong answer, and nothing is sent anywhere.";

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-label uppercase text-muted" aria-live="polite">
              {isQuestion ? `Question ${questionNumber} of ${followUpCount}` : "The problem"}
            </p>
            {isQuestion ? (
              <p className="font-mono text-label uppercase text-muted">
                {Math.round((questionNumber / followUpCount) * 100)}%
              </p>
            ) : null}
          </div>
          {isQuestion ? (
            <div
              role="progressbar"
              aria-label="Assessment progress"
              aria-valuemin={1}
              aria-valuemax={followUpCount}
              aria-valuenow={questionNumber}
              className="mt-2 h-0.5 w-full overflow-hidden bg-line"
            >
              <div
                className="h-full origin-left bg-ink transition-transform duration-300 ease-brand motion-reduce:transition-none"
                style={{ transform: `scaleX(${questionNumber / followUpCount})` }}
              />
            </div>
          ) : (
            <div aria-hidden className="mt-2 h-0.5 w-full bg-line" />
          )}
        </div>

        <div key={`${formStage}-${questionIndex}`} className="form-step-in flex flex-col gap-5">
          <div>
            <h2 ref={headingRef} tabIndex={-1} className="text-h2 outline-none scroll-mt-28">
              {heading}
            </h2>
            <p className="mt-2 text-body text-muted">{intro}</p>
          </div>

          {formStage === "problem" ? (
            <fieldset className="flex flex-col gap-3">
              <legend className="sr-only">{problemPrompt}</legend>
              <div className="grid gap-2">
                {assessmentProblems.map((candidate) => (
                  <ChoiceCard
                    key={candidate.id}
                    name="assessment-problem"
                    value={candidate.id}
                    label={candidate.label}
                    detail={candidate.detail}
                    checked={problemId === candidate.id}
                    onSelect={() => chooseProblem(candidate.id)}
                  />
                ))}
              </div>
            </fieldset>
          ) : null}

          {question ? (
            <fieldset
              className="flex flex-col gap-3"
              aria-describedby={error ? "assessment-error" : undefined}
            >
              <legend className="sr-only">{question.prompt}</legend>
              <div className="grid gap-2">
                {question.options.map((option) => (
                  <ChoiceCard
                    key={option.value}
                    name={`assessment-${question.id}`}
                    value={option.value}
                    label={option.label}
                    checked={answers[question.id] === option.value}
                    onSelect={() => chooseAnswer(question.id, option.value)}
                  />
                ))}
              </div>
            </fieldset>
          ) : null}
        </div>

        <p
          id="assessment-error"
          role="alert"
          className={cn("text-small text-danger", error ? "" : "sr-only")}
        >
          {error}
        </p>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {formStage === "problem" ? (
            <ButtonLink href="/solutions" variant="secondary" className="w-full sm:w-auto">
              Back to solutions
            </ButtonLink>
          ) : (
            <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={goBack}>
              Back
            </Button>
          )}

          <Button type="submit" className="w-full sm:w-auto">
            {formStage === "questions" && questionIndex + 1 === followUpCount
              ? "See the result"
              : "Continue"}
          </Button>
        </div>

        <p className="text-small text-muted">
          No contact details, no account and no email gate. Your answers stay in this page and are
          not sent or saved.
        </p>
      </form>
    </div>
  );
}

function ChoiceCard({
  name,
  value,
  label,
  detail,
  checked,
  onSelect,
}: {
  name: string;
  value: string;
  label: string;
  detail?: string;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label className={choiceCard}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
        className="mt-1 size-4 shrink-0 accent-ink"
      />
      <span className="flex flex-col gap-1">
        <span className="text-small font-medium text-ink">{label}</span>
        {detail ? <span className="text-small text-muted">{detail}</span> : null}
      </span>
    </label>
  );
}

function ResultView({
  result,
  headingRef,
  onRestart,
}: {
  result: AssessmentResult;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const primary = serviceCategoryById(result.primary.categoryId);
  const secondary = result.secondary ? serviceCategoryById(result.secondary.categoryId) : undefined;
  if (!primary) return null;

  return (
    <div className="form-step-in flex flex-col gap-6">
      <div>
        <p className="font-mono text-label uppercase text-muted">Preliminary result</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-3 text-h2 outline-none scroll-mt-28">
          The closest fit is {primary.name}.
        </h2>
        <p className="mt-3 text-body text-muted">{primary.purpose}</p>
      </div>

      <div className="rounded-md border border-line bg-paper-2 p-4">
        <h3 className="text-h3">Why this direction</h3>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-small text-ink">
          {result.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-h3">What that work usually involves</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {primary.services.slice(0, 4).map((service) => (
            <li key={service} className="border-t border-line pt-2 text-small text-ink">
              {service}
            </li>
          ))}
        </ul>
      </div>

      {secondary ? (
        <div className="border-t border-line pt-4">
          <p className="font-mono text-label uppercase text-muted">Also worth a look</p>
          <p className="mt-2 text-body text-ink">{secondary.name}</p>
          <p className="mt-1 text-small text-muted">{secondary.purpose}</p>
          <div className="mt-3">
            <ArrowLink href={`/solutions/${secondary.id}`}>Read about {secondary.name}</ArrowLink>
          </div>
        </div>
      ) : null}

      <p className="rounded-md border border-line bg-paper-2 p-4 text-small text-muted">
        {preliminaryNote}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <ButtonLink href={`/start-a-project?focus=${primary.id}`} className="w-full sm:w-auto">
          Discuss this with us
        </ButtonLink>
        <ButtonLink
          href={`/solutions/${primary.id}`}
          variant="secondary"
          className="w-full sm:w-auto"
        >
          Read about {primary.name}
        </ButtonLink>
        <Button type="button" variant="ghost" onClick={onRestart} className="w-full sm:w-auto">
          Start again
        </Button>
      </div>

      <p className="text-small text-muted">
        Taking it further is optional. Nothing you chose here has been sent or saved.
      </p>
    </div>
  );
}
