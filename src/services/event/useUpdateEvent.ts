import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';
import type { EventFormData } from '../../types/event';

interface UpdateEventPayload extends EventFormData {
  id: string;
}

export const updateEvent = async (eventData: UpdateEventPayload) => {
  try {
    const response = await Axios.post(API_ENDPOINTS.EVENT.UPDATE, eventData);
    return response.data;
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
};
