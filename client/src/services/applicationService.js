import api from './api';

export const applicationService = {
  async getAll(params = {}) {
    const { data } = await api.get('/applications', { params });
    return data;
  },

  async getStats() {
    const { data } = await api.get('/applications/stats');
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/applications/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/applications', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/applications/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/applications/${id}`);
    return data;
  },
};

export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract', 'Remote'];
export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Rejected',
  'Selected',
];
