import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

interface UpdateEventPayload {
  id: string;
  name: string;
  description: string;
  start_time: string;
  end_time: string;
  category_id: string[];
}

export const updateEvent = async (eventData: UpdateEventPayload) => {
  try {
    const { id, ...data } = eventData;
    const response = await Axios.post(`${API_ENDPOINTS.EVENT.UPDATE}?eventId=${id}`, data);
    return response.data;
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
};
