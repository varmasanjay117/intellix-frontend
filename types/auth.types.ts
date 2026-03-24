export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roleName: string;
  isEmailVerified: boolean;
}

export interface LoginResponse {
  message: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  data: { id: string; name: string; email: string };
}

export interface ApiErrorResponse {
  message: string;
  errorCode?: string;
}
