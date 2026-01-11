import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

interface CheckOverlapPayload {
  start_time: string;
  end_time: string;
  event_id?: string;
}

export const checkEventOverlap = async (payload: CheckOverlapPayload) => {
  try {
    const response = await Axios.post(API_ENDPOINTS.EVENT.CHECK_OVERLAP, payload);
    return response.data;
  } catch (error) {
    console.error('Error checking overlap:', error);
    throw error;
  }
};
