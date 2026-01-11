import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

interface CreateEventPayload {
  name: string;
  description: string;
  start_time: string;
  end_time: string;
  category_id: string[];
}

export const createEvent = async (eventData: CreateEventPayload) => {
  try {
    const response = await Axios.post(API_ENDPOINTS.EVENT.CREATE, eventData);
    return response.data;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
};
