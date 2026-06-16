import type { AuthSession } from "@/lib/auth-storage";
import { ApiError, apiClient } from "@/lib/api/client";

export interface LoginPayload {
  username: string;
  password: string;
}

interface LoginApiResponse {
  status: boolean;
  message: string;
  data?: {
    userId: string;
    roles: string[];
    token: string;
    min?: string;
  };
}

export async function loginUser(payload: LoginPayload): Promise<AuthSession> {
  const response = await apiClient<LoginApiResponse>("/user/login", {
    method: "POST",
    auth: false,
    body: payload,
  });

  if (!response.status || !response.data?.token) {
    throw new ApiError(response.message || "Login failed.", 400, response);
  }

  return {
    accessToken: response.data.token,
    expiresAt: response.data.min ?? null,
    user: {
      id: response.data.userId,
      email: payload.username,
      username: payload.username,
      name: payload.username,
      roles: response.data.roles,
    },
  };
}
