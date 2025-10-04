// src/actions/login.js
import axios from 'axios';
import Config from '../config';

const login = async (email, password) => {
  try {
    const response = await axios.post(`${Config.url || ''}/api/login`, { email, password }, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log('Login successful:', response.data);
    return response.data; // backend se jo bhi response aa raha hai wo return ho
  } catch (error) {
    if (error.response) {
      // Backend ne response bheja par status error tha
      console.error('Login failed:', error.response.data);
      throw error.response.data; // frontend me error handle karne ke liye throw
    } else if (error.request) {
      // Request bheji gayi, lekin response nahi aaya
      console.error('No response from server:', error.request);
      throw { message: 'Server not responding' };
    } else {
      console.error('Error:', error.message);
      throw { message: error.message };
    }
  }
};

export default login;
