import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';
import type { EventFormData } from '../../types/event';

export const createEvent = async (eventData: EventFormData) => {
  try {
    const response = await Axios.post(API_ENDPOINTS.EVENT.CREATE, eventData);
    return response.data;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
};
