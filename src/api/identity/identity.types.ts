import type { OnboardingContextsResponseDto } from '@/api/onboarding/onboarding.types'

export interface RegisterRequestDto {
  email: string
  password: string
  firstname: string
  lastname: string
}

export interface LoginRequestDto {
  email: string
  password: string
}

export interface TokenRefreshRequestDto {
  jwt: string
  refreshToken: string
}

export interface LogoutRequestDto {
  refreshToken: string
}

export interface JwtResponseDto {
  jwt?: string | null
  refreshToken?: string | null
}

export interface SpaJwtResponseDto extends JwtResponseDto {
  email?: string | null
  roles?: string[] | null
  onboarding?: OnboardingContextsResponseDto | null
}
