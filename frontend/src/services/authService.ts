import { api } from './api';

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      _id: string;
      username: string;
      email: string;
      createdAt: string;
    };
    token: string;
  };
}

export const authService = {
  login: async (emailOrUsername: string, password: string): Promise<AuthResponse> => {
    // If it looks like an email, send email field. Otherwise, send username field.
    const isEmail = emailOrUsername.includes('@');
    const payload = isEmail 
      ? { email: emailOrUsername, password } 
      : { username: emailOrUsername, password };
      
    const response = await api.post<AuthResponse>('/auth/login', payload);
    return response.data;
  },

  register: async (username: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', {
      username,
      email,
      password,
    });
    return response.data;
  },
};
