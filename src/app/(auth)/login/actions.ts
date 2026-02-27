"use server";

export interface LoginState {
  error?: string;
}

export async function login(
  _prevState: LoginState,
  _formData: FormData
): Promise<LoginState> {
  // Stub -- full implementation in Task 2
  return { error: "Inte implementerat annu" };
}

export async function logout(): Promise<void> {
  // Stub -- full implementation in Task 2
}
