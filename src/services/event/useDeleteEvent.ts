import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

export const deleteEvent = async (eventId: string) => {
  try {
    const response = await Axios.delete(`${API_ENDPOINTS.EVENT.DELETE}?eventId=${eventId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
};
