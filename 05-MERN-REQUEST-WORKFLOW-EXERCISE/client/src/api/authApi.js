import client from "./axiosClient";

export const register = (body) => client.post("/auth/register", body);
export const login = (body) => client.post("/auth/login", body);
export const me = (config) => client.get("/auth/me", config);
export const logout = () => client.post("/auth/logout");
