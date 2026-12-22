import {
  assessmentProblemById,
  type AssessmentProblem,
  type CategoryId,
  type CategoryWeights,
} from "@/content/assessment";
import { serviceCategories } from "@/content/services";

/**
 * The deterministic recommendation map for the business assessment (Stage 15).
 *
 * Every follow-up option carries weights towards the four published
 * categories; the scorer adds them up and nothing else. `/lib/assessment.test.ts`
 * walks every answer combination, so a change to the weights that breaks a
 * mapping is caught rather than discovered by a visitor.
 *
 * Ties resolve to the order the categories are published in (market entry,
 * digital products, business systems, market visibility), never to object key
 * order or to chance, so the same answers always produce the same result.
 */

export type AssessmentAnswers = {
  problem: string;
  followUps: Record<string, string>;
};

export type CategoryScore = {
  categoryId: CategoryId;
  score: number;
};

export type AssessmentResult = {
  problem: AssessmentProblem;
  primary: CategoryScore;
  /** Only shown when it is close enough to be worth reading. */
  secondary: CategoryScore | null;
  /** All four categories, highest first. */
  ranked: CategoryScore[];
  /** Sentences built from the answers that pointed at the primary. */
  reasons: string[];
};

const categoryOrder: CategoryId[] = serviceCategories.map((category) => category.id);

/** A second category is only surfaced when it is within this many points. */
const secondaryMargin = 2;

function addWeights(totals: Map<CategoryId, number>, weights: CategoryWeights): void {
  for (const categoryId of categoryOrder) {
    const weight = weights[categoryId];
    if (weight) totals.set(categoryId, (totals.get(categoryId) ?? 0) + weight);
  }
}

function selectedOption(problem: AssessmentProblem, questionId: string, followUps: Record<string, string>) {
  const question = problem.questions.find((candidate) => candidate.id === questionId);
  if (!question) return undefined;
  const value = followUps[questionId];
  if (value === undefined) return undefined;
  return question.options.find((option) => option.value === value);
}

/**
 * True only when every follow-up has one of its own options. The UI uses this
 * to decide whether the result screen can be shown.
 */
export function isAssessmentComplete(
  problem: AssessmentProblem,
  followUps: Record<string, string>,
): boolean {
  return problem.questions.every((question) => {
    const value = followUps[question.id];
    return value !== undefined && question.options.some((option) => option.value === value);
  });
}

export function assessAnswers(answers: AssessmentAnswers): AssessmentResult | null {
  const problem = assessmentProblemById(answers.problem);
  if (!problem) return null;

  const totals = new Map<CategoryId, number>(categoryOrder.map((categoryId) => [categoryId, 0]));
  addWeights(totals, problem.weights);

  for (const question of problem.questions) {
    const option = selectedOption(problem, question.id, answers.followUps);
    if (option) addWeights(totals, option.weights);
  }

  const ranked: CategoryScore[] = categoryOrder
    .map((categoryId, index) => ({ categoryId, score: totals.get(categoryId) ?? 0, index }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ categoryId, score }) => ({ categoryId, score }));

  const primary = ranked[0];
  const runnerUp = ranked[1];
  const secondary =
    runnerUp.score > 0 && runnerUp.score >= primary.score - secondaryMargin ? runnerUp : null;

  return {
    problem,
    primary,
    secondary,
    ranked,
    reasons: reasonsFor(problem, answers.followUps, primary.categoryId),
  };
}

/**
 * “You chose …” plus the answers that carried weight for the recommended
 * category. An answer that pointed elsewhere is never quoted as a reason, and
 * every line is traceable to something the visitor selected.
 */
function reasonsFor(
  problem: AssessmentProblem,
  followUps: Record<string, string>,
  primaryId: CategoryId,
): string[] {
  const reasons = [`You chose “${problem.label}”.`];

  for (const question of problem.questions) {
    if (reasons.length === 3) break;
    const option = selectedOption(problem, question.id, followUps);
    if (!option) continue;
    if ((option.weights[primaryId] ?? 0) > 0) reasons.push(`You told us ${option.signal}.`);
  }

  return reasons;
}
