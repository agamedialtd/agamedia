import { describe, expect, it } from "vitest";
import {
  assessmentProblemById,
  assessmentProblems,
  needsForFocus,
  preliminaryNote,
  type AssessmentProblem,
  type CategoryId,
} from "../content/assessment";
import { needValues } from "./enquiry-schema";
import { serviceCategories } from "../content/services";
import { assessAnswers, isAssessmentComplete, type AssessmentAnswers } from "./assessment";

const categoryIds: CategoryId[] = serviceCategories.map((category) => category.id);
const categoryIdSet = new Set<string>(categoryIds);

function allAnswers(problem: AssessmentProblem): AssessmentAnswers[] {
  let combos: Array<Record<string, string>> = [{}];
  for (const question of problem.questions) {
    combos = combos.flatMap((partial) =>
      question.options.map((option) => ({ ...partial, [question.id]: option.value })),
    );
  }
  return combos.map((followUps) => ({ problem: problem.id, followUps }));
}

describe("the assessment content", () => {
  it("offers the blueprint's seven starting problems, once each", () => {
    const ids = assessmentProblems.map((problem) => problem.id);
    expect(ids).toEqual([
      "visibility",
      "conversion",
      "presence",
      "operations",
      "product",
      "launch",
      "unsure",
    ]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("asks two or three follow-ups per problem", () => {
    for (const problem of assessmentProblems) {
      expect(problem.questions.length).toBeGreaterThanOrEqual(2);
      expect(problem.questions.length).toBeLessThanOrEqual(3);
    }
  });

  it("keeps question ids and option values unique inside each problem", () => {
    for (const problem of assessmentProblems) {
      const questionIds = problem.questions.map((question) => question.id);
      expect(new Set(questionIds).size).toBe(questionIds.length);
      for (const question of problem.questions) {
        const values = question.options.map((option) => option.value);
        expect(new Set(values).size).toBe(values.length);
      }
    }
  });

  it("points every answer at a real category, with no zero or negative weight", () => {
    for (const problem of assessmentProblems) {
      for (const question of problem.questions) {
        for (const option of question.options) {
          const entries = Object.entries(option.weights);
          expect(entries.length).toBeGreaterThan(0);
          for (const [categoryId, weight] of entries) {
            expect(categoryIdSet.has(categoryId)).toBe(true);
            expect(weight).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("publishes no figure and no promised outcome in any answer", () => {
    for (const problem of assessmentProblems) {
      expect(problem.label).not.toMatch(/[0-9£$€%]/);
      for (const question of problem.questions) {
        expect(question.prompt).not.toMatch(/[0-9£$€%]/);
        for (const option of question.options) {
          expect(option.label).not.toMatch(/[0-9£$€%]/);
          expect(option.signal).not.toMatch(/[0-9£$€%]/);
          expect(option.signal.endsWith(".")).toBe(false);
          expect(option.signal).toBe(option.signal.trim());
        }
      }
    }
  });

  it("describes itself as preliminary and not an audit", () => {
    expect(preliminaryNote).toMatch(/preliminary/i);
    expect(preliminaryNote).toMatch(/not an audit/i);
  });
});

describe("assessmentProblemById", () => {
  it("finds a real problem", () => {
    expect(assessmentProblemById("operations")?.label).toBe("Too much is done by hand");
  });

  it("returns nothing for an unknown or empty id", () => {
    expect(assessmentProblemById("nonsense")).toBeUndefined();
    expect(assessmentProblemById("")).toBeUndefined();
    expect(assessmentProblemById(null)).toBeUndefined();
  });
});

describe("assessAnswers on chosen cases", () => {
  const cases: Array<{
    name: string;
    answers: AssessmentAnswers;
    primary: CategoryId;
    secondary: CategoryId | null;
  }> = [
    {
      name: "a current site, ranking well and clear online: market visibility",
      answers: {
        problem: "visibility",
        followUps: { website: "current", search: "first-results", clarity: "clear" },
      },
      primary: "market-visibility",
      secondary: null,
    },
    {
      name: "no site, rarely found, unclear online: market entry, tie broken by published order",
      answers: {
        problem: "visibility",
        followUps: { website: "none", search: "rarely", clarity: "unclear" },
      },
      primary: "market-entry",
      secondary: "market-visibility",
    },
    {
      name: "a site and brand that undersell the work: market entry",
      answers: {
        problem: "presence",
        followUps: { match: "no", consistency: "inconsistent", maintained: "never" },
      },
      primary: "market-entry",
      secondary: null,
    },
    {
      name: "disconnected tools that most of the team works around: business systems",
      answers: {
        problem: "operations",
        followUps: { "manual-work": "data", integration: "isolated", people: "most" },
      },
      primary: "business-systems",
      secondary: null,
    },
    {
      name: "a customer product replacing a spreadsheet: digital products",
      answers: {
        problem: "product",
        followUps: { users: "customers", replaces: "paper", systems: "yes" },
      },
      primary: "digital-products",
      secondary: null,
    },
    {
      name: "a new business with only a name and an idea: market entry",
      answers: {
        problem: "launch",
        followUps: { what: "business", exists: "idea", first: "presence" },
      },
      primary: "market-entry",
      secondary: null,
    },
    {
      name: "manual work and lost admin time: business systems",
      answers: {
        problem: "unsure",
        followUps: { week: "admin", symptom: "admin-time", quarter: "delivery" },
      },
      primary: "business-systems",
      secondary: null,
    },
    {
      name: "nobody can find us, few enquiries: market visibility",
      answers: {
        problem: "unsure",
        followUps: { week: "find", symptom: "few-enquiries", quarter: "enquiries" },
      },
      primary: "market-visibility",
      secondary: null,
    },
    {
      name: "unanswered enquiries and unclear pages: visibility, with entry close behind",
      answers: {
        problem: "conversion",
        followUps: { followup: "unanswered", "next-step": "some-pages", tracking: "roughly" },
      },
      primary: "market-visibility",
      secondary: "market-entry",
    },
  ];

  for (const testCase of cases) {
    it(testCase.name, () => {
      const result = assessAnswers(testCase.answers);
      expect(result).not.toBeNull();
      expect(result?.primary.categoryId).toBe(testCase.primary);
      expect(result?.secondary?.categoryId ?? null).toBe(testCase.secondary);
    });
  }
});

describe("every answer combination", () => {
  it("recommends a real category with a positive score, the same way twice", () => {
    for (const problem of assessmentProblems) {
      const combinations = allAnswers(problem);
      expect(combinations.length).toBeGreaterThan(0);

      for (const answers of combinations) {
        const result = assessAnswers(answers);
        expect(result).not.toBeNull();
        if (!result) continue;

        expect(categoryIdSet.has(result.primary.categoryId)).toBe(true);
        expect(result.primary.score).toBeGreaterThan(0);
        expect(result.ranked.map((entry) => entry.categoryId).sort()).toEqual([...categoryIds].sort());

        for (let index = 1; index < result.ranked.length; index += 1) {
          expect(result.ranked[index - 1].score).toBeGreaterThanOrEqual(result.ranked[index].score);
        }

        expect(JSON.stringify(assessAnswers(answers))).toBe(JSON.stringify(result));
        expect(isAssessmentComplete(problem, answers.followUps)).toBe(true);

        expect(result.reasons.length).toBeGreaterThan(0);
        expect(result.reasons.length).toBeLessThanOrEqual(3);
        expect(result.reasons[0]).toContain(problem.label);
        for (const reason of result.reasons) expect(reason.endsWith(".")).toBe(true);

        if (result.secondary) {
          expect(result.secondary.score).toBeGreaterThan(0);
          expect(result.secondary.score).toBeGreaterThanOrEqual(result.primary.score - 2);
          expect(result.secondary.categoryId).not.toBe(result.primary.categoryId);
          expect(result.secondary.score).toBe(result.ranked[1].score);
        } else {
          const runnerUp = result.ranked[1];
          expect(runnerUp.score === 0 || runnerUp.score < result.primary.score - 2).toBe(true);
        }
      }
    }
  });

  it("can reach all four categories as the primary recommendation", () => {
    const reached = new Set<CategoryId>();
    for (const problem of assessmentProblems) {
      for (const answers of allAnswers(problem)) {
        const result = assessAnswers(answers);
        if (result) reached.add(result.primary.categoryId);
      }
    }
    expect([...reached].sort()).toEqual([...categoryIds].sort());
  });

  it("cites only the answers that carried weight for the recommended category", () => {
    for (const problem of assessmentProblems) {
      for (const answers of allAnswers(problem)) {
        const result = assessAnswers(answers);
        if (!result) continue;

        const permitted = new Set([`You chose “${problem.label}”.`]);
        for (const question of problem.questions) {
          const selected = answers.followUps[question.id];
          const option = question.options.find((candidate) => candidate.value === selected);
          if (option && (option.weights[result.primary.categoryId] ?? 0) > 0) {
            permitted.add(`You told us ${option.signal}.`);
          }
        }

        for (const reason of result.reasons) expect(permitted.has(reason)).toBe(true);
      }
    }
  });
});

describe("defensive input handling", () => {
  it("returns nothing for a problem that does not exist", () => {
    expect(assessAnswers({ problem: "none", followUps: {} })).toBeNull();
  });

  it("ignores follow-up values that belong to another problem or to nothing", () => {
    const base = assessAnswers({ problem: "visibility", followUps: {} });
    const polluted = assessAnswers({
      problem: "visibility",
      followUps: { website: "not-an-option", followup: "unanswered", constructor: "x" },
    });
    expect(polluted).toEqual(base);
  });

  it("still answers from incomplete answers, and knows they are incomplete", () => {
    const problem = assessmentProblemById("operations");
    expect(problem).toBeDefined();
    if (!problem) return;

    expect(isAssessmentComplete(problem, {})).toBe(false);
    expect(isAssessmentComplete(problem, { "manual-work": "data" })).toBe(false);
    expect(assessAnswers({ problem: "operations", followUps: {} })?.primary.categoryId).toBe(
      "business-systems",
    );
  });
});

describe("needsForFocus", () => {
  it("maps each category to real discovery-form needs", () => {
    const valid = new Set<string>(needValues);
    for (const categoryId of categoryIds) {
      const needs = needsForFocus(categoryId);
      expect(needs.length).toBeGreaterThan(0);
      for (const need of needs) expect(valid.has(need)).toBe(true);
    }
  });

  it("ignores missing values and inherited object keys", () => {
    for (const value of [null, undefined, "", "nonsense", "toString", "__proto__"]) {
      expect(needsForFocus(value)).toEqual([]);
    }
  });
});
