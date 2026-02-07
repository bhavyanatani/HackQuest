import axios from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error.response?.data?.message || error.message || 'Something went wrong';
        toast.error(message);
        return Promise.reject(error);
    }
);

export const getHealth = () => api.get('/health');
export const getSimulationState = () => api.get('/simulation/state');
export const getRoundHistory = (limit = 20) => api.get(`/simulation/rounds?limit=${limit}`);
export const getAgentLogs = (limit = 30) => api.get(`/simulation/agent-logs?limit=${limit}`);
export const getMessages = (limit = 30) => api.get(`/simulation/messages?limit=${limit}`);
export const resetSimulation = () => api.post('/simulation/reset');
export const startSimulation = () => api.post('/simulation/start');
export const pauseSimulation = () => api.post('/simulation/pause');
export const resumeSimulation = () => api.post('/simulation/resume');
export const getSimulationStatus = () => api.get('/simulation/status');

export default api;
