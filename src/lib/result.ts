export type ActionResult<T = undefined> =
  | { success: true; data: T; message?: string }
  | { success: false; error: { code: string; message: string; fields?: Record<string, string> } };

export const ok = <T = undefined>(data?: T, message?: string): ActionResult<T> => ({
  success: true,
  data: data as T,
  message,
});

export const fail = (
  code: string,
  message: string,
  fields?: Record<string, string>,
): ActionResult<never> => ({ success: false, error: { code, message, fields } });

export type FormState = ActionResult<unknown> | null;
