const axios = require('axios');
const config = require('./config');

function createApi() {
  const baseURL = config.get('apiUrl');

  return axios.create({
    baseURL,
    timeout: config.get('timeout') || 10000,
    headers: {
      'Content-Type': 'application/json'
    }
  });
}

function normalizeError(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.code === 'ECONNREFUSED') {
    return 'Tidak bisa terhubung ke backend CallSphere. Pastikan server backend berjalan.';
  }

  return error.message || 'Unknown error';
}

module.exports = {
  createApi,
  normalizeError
};
