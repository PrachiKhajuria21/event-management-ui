import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

export const getEvent = async (eventId: string) => {
  try {
    const response = await Axios.get(`${API_ENDPOINTS.EVENT.GET_ONE}?eventId=${eventId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching event:', error);
    throw error;
  }
};
