import axios from 'axios';

var baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

var axiosClient = axios.create({
  baseURL: baseURL
});

axiosClient.interceptors.request.use(function (config) {
  var token = localStorage.getItem('tbb_token');

  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }

  return config;
});

export default axiosClient;
