import axios from 'axios';

export const postCreate = (data) => {
  return axios.post('/api/register', data);
};

export const postUpdate = (data) => {
  return axios.post('/api/user/edit', data);
};

export const postDelete = (data) => {
  return axios.post('/api/user/delete', data);
};

export const postLogin = (data) => {
  return axios.post('/api/login', data);
};
