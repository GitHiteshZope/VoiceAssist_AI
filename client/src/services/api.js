import axios from 'axios';
import { io } from 'socket.io-client';

const API_BASE = '/api';
const SOCKET_URL = window.location.origin.includes('localhost')
  ? 'http://localhost:5001'
  : window.location.origin;

// Socket.io instance singleton
export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
});

export const api = {
  // Calls REST
  getCalls: (params) => axios.get(`${API_BASE}/calls`, { params }),
  getStats: () => axios.get(`${API_BASE}/calls/stats`),
  getCallById: (id) => axios.get(`${API_BASE}/calls/${id}`),
  deleteCall: (id) => axios.delete(`${API_BASE}/calls/${id}`),
  clearAllCalls: () => axios.delete(`${API_BASE}/calls/clear/all`),

  // Config REST
  getConfig: () => axios.get(`${API_BASE}/config`),
  updateConfig: (data) => axios.put(`${API_BASE}/config`, data),

  // Simulator REST
  startSimulator: (data) => axios.post(`${API_BASE}/simulator/start`, data),
  sendSimulatorMessage: (data) => axios.post(`${API_BASE}/simulator/message`, data),
  endSimulator: (data) => axios.post(`${API_BASE}/simulator/end`, data),
};
