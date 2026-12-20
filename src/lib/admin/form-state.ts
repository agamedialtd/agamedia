/**
 * The state a Server Action hands back to `useActionState`. It carries a fixed
 * message, never a submitted value and never a database error (D84).
 */
export type AdminFormState =
  | { status: "idle" }
  | { status: "ok"; message: string }
  | { status: "error"; message: string };

export const idleAdminFormState: AdminFormState = { status: "idle" };

/**
 * Content forms carry two extra kinds of failure: field errors from validation,
 * and publish blockers that are not field errors at all (a quote without
 * recorded permission). Both are our own sentences.
 */
export type ContentFormState =
  | { status: "idle" }
  | { status: "ok"; message: string }
  | {
      status: "error";
      message: string;
      errors?: Record<string, string>;
      blockers?: string[];
    };

export const idleContentFormState: ContentFormState = { status: "idle" };

export const genericLoginFailure = "Email or password is not correct.";

export const loginRateLimitedMessage = "Too many attempts. Wait a few minutes and try again.";
