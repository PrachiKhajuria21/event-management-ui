// Backend response format (snake_case)
export interface EventBackend {
  _id: string;
  name: string;
  description: string;
  start_time: string;
  end_time: string;
  category_id: Array<{ _id: string; name: string }>;
}

// Frontend format (camelCase)
export interface Event {
  id: string;
  name: string;
  description: string;
  startTime: string;
  endTime: string;
  categories: string[];
}

// Form data format (camelCase for form, will be transformed to snake_case for API)
export interface EventFormData {
  name: string;
  description: string;
  start_time: string;
  end_time: string;
  categories: string[];
}

// Helper function to transform backend data to frontend format
export const transformEventFromBackend = (backendEvent: EventBackend): Event => {
  return {
    id: backendEvent._id,
    name: backendEvent.name,
    description: backendEvent.description,
    startTime: backendEvent.start_time,
    endTime: backendEvent.end_time,
    categories: backendEvent.category_id.map(cat => cat._id),
  };
};

// Helper function to transform form data to backend format
export const transformEventToBackend = (formData: Omit<Event, 'id'>): Omit<EventFormData, 'name' | 'description'> => {
  return {
    start_time: formData.startTime,
    end_time: formData.endTime,
    category_id: formData.categories,
  };
};
