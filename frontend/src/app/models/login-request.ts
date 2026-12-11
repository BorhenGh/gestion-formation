/** Corps de POST /api/v1/auth/authenticate (AuthenticationRequest). */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Réponse de /authenticate et /register (AuthenticationResponse). */
export interface AuthResponse {
  access_token: string;
  refresh_token: string;
}
