import client from './axiosClient';

export const registerUser = data => client.post('/auth/register', data, { skipSessionExpiry: true });
export const loginUser = data => client.post('/auth/login', data, { skipSessionExpiry: true });
export const getProfile = (initial = false) => client.get('/auth/me', { skipSessionExpiry: initial });
export const logoutUser = () => client.post('/auth/logout', null, { skipSessionExpiry: true });
