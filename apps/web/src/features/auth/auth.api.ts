import { api } from "@/lib/api";

export const {
  register: registerApi,
  login: loginApi,
  getMe: getMeApi,
  logout: logoutApi,
} = api.auth;
