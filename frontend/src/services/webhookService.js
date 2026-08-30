import api from './api';

export const webhookService = {
  async simulatePush(simulationData) {
    const response = await api.post('/webhooks/simulate', simulationData);
    return response.data;
  }
};
