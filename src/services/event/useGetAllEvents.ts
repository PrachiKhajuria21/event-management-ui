import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

export const getAllEvents = async () => {
  try {
    const response = await Axios.get(API_ENDPOINTS.EVENT.GET_ALL);
    return response.data;
  } catch (error) {
    console.error('Error fetching events:', error);
    throw error;
  }
};
