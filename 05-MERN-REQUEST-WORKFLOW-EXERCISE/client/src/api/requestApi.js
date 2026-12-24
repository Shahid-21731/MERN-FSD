import client from "./axiosClient";

export const listMine = () => client.get("/requests/my");
export const listAll = () => client.get("/requests");
export const getOne = (id) => client.get(`/requests/${id}`);
export const create = (body) => client.post("/requests", body);
export const edit = (id, body) => client.patch(`/requests/${id}`, body);
export const submit = (id) => client.patch(`/requests/${id}/submit`);
export const discard = (id) => client.delete(`/requests/${id}`);
export const cancel = (id) => client.patch(`/requests/${id}/cancel`);
export const decide = (id, body) => client.patch(`/requests/${id}/status`, body);
