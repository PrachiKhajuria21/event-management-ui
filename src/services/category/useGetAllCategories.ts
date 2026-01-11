import Axios from '../../config/Axios';
import { API_ENDPOINTS } from '../../constants/apiEndpoint';

export const getAllCategories = async () => {
  try {
    const response = await Axios.get(API_ENDPOINTS.CATEGORY.GET_ALL);
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};
