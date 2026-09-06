import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
});

export async function scheduleEmail(data: any) {
  const response = await api.post('/emails/schedule', data);
  return response.data;
}

export async function fetchScheduledEmails() {
  const response = await api.get('/emails/scheduled');
  return response.data;
}

export async function fetchSentEmails() {
  const response = await api.get('/emails/sent');
  return response.data;
}

export default api;
