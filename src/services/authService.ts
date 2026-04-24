import api from './api'

interface LoginPayload {
  email: string
  senha: string
}

interface RegistroPayload {
  nome: string
  email: string
  senha: string
}

export interface AuthResponse {
  token: string
  nome: string
  email: string
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', payload)
  return data
}

export async function registrar(payload: RegistroPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/registrar', payload)
  return data
}
