import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import MultiSelect from '../components/MultiSelect';
import Button from '../components/Button';
import type { EventFormData } from '../types/event';
import type { Category } from '../types/category';
import { getAllCategories } from '../services/category';
import { createEvent, updateEvent, getEvent, checkEventOverlap } from '../services/event';

const EventForm: React.FC = () => {
  const navigate = useNavigate();
  const {id} = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);
  const [isCheckingOverlap, setIsCheckingOverlap] = useState(false);
  const [backendErrors, setBackendErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
  } = useForm<EventFormData>({
    defaultValues: {
      name: '',
      description: '',
      startTime: '',
      endTime: '',
      categories: [],
    },
  });

  // Watch start and end time for overlap checking
  const startTime = watch('startTime');
  const endTime = watch('endTime');

  // Load categories from API
  useEffect(() => {
    let isMounted = true;
    
    const fetchCategories = async () => {
      try {
        const response = await getAllCategories();
        if (isMounted && response && response.data) {
          setCategories(response.data);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error loading categories:', error);
        }
      }
    };
    fetchCategories();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Check for overlap when start or end time changes
  useEffect(() => {
    const checkOverlap = async () => {
      if (!startTime || !endTime) {
        setOverlapWarning(null);
        return;
      }

      if (new Date(endTime) <= new Date(startTime)) {
        setOverlapWarning(null);
        return;
      }

      setIsCheckingOverlap(true);
      try {
        const payload = {
          start_time: new Date(startTime).toISOString(),
          end_time: new Date(endTime).toISOString(),
          ...(id && { event_id: id }),
        };

        const response = await checkEventOverlap(payload);
        
        if (response && response.hasOverlap) {
          setOverlapWarning(response.message || 'This event overlaps with an existing event');
        } else {
          setOverlapWarning(null);
        }
      } catch (error) {
        console.error('Error checking overlap:', error);
        setOverlapWarning(null);
      } finally {
        setIsCheckingOverlap(false);
      }
    };

    const timeoutId = setTimeout(() => {
      checkOverlap();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [startTime, endTime, id]);

  // Load event data if editing
  useEffect(() => {
    if (id) {
      const loadEvent = async () => {
        setIsLoadingData(true);
        try {
          const response = await getEvent(id);
          if (response && response.data) {
            const backendEvent = response.data;
            
            const categoryIds = Array.isArray(backendEvent.categories) 
              ? backendEvent.categories.map((cat: any) => cat.id) 
              : [];
            
            const formData: EventFormData = {
              name: backendEvent.name || '',
              description: backendEvent.description || '',
              startTime: backendEvent.start_time ? backendEvent.start_time.slice(0, 16) : '',
              endTime: backendEvent.end_time ? backendEvent.end_time.slice(0, 16) : '',
              categories: categoryIds,
            };
            
            reset(formData);
          } else {
            navigate('/');
          }
        } catch (error) {
          console.error('Error loading event:', error);
          navigate('/');
        } finally {
          setIsLoadingData(false);
        }
      };
      loadEvent();
    }
  }, [id, navigate, reset]);

  const onFormSubmit = async (data: EventFormData) => {
    setIsLoading(true);
    setBackendErrors([]);

    try {
      // Transform form data (camelCase) to backend format (snake_case)
      const backendData = {
        name: data.name,
        description: data.description,
        start_time: new Date(data.startTime).toISOString(),
        end_time: new Date(data.endTime).toISOString(),
        category_id: data.categories,
      };

      if (id) {
        const response = await updateEvent({id, ...backendData });
        if (response && response.success) {
          navigate('/');
        } else if (response && response.errors) {
          setBackendErrors(response.errors);
        }
      } else {
        const response = await createEvent(backendData);
        if (response && response.success) {
          navigate('/');
        } else if (response && response.errors) {
          setBackendErrors(response.errors);
        }
      }
    } catch (error: any) {
      console.error('Error saving event:', error);
      
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        if (errorData.errors && Array.isArray(errorData.errors)) {
          setBackendErrors(errorData.errors);
        } else if (errorData.message) {
          setBackendErrors([errorData.message]);
        } else {
          setBackendErrors(['Failed to save event. Please try again.']);
        }
      } else {
        setBackendErrors(['Failed to save event. Please try again.']);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 border border-gray-200">
          <div className="mb-8">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-green-600 hover:text-green-800 mb-6 transition-all duration-200 cursor-pointer font-medium group"
            >
              <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to Events</span>
            </button>
            <div className="border-l-4 border-green-600 pl-4">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {id ? 'Edit Event' : 'Create Event'}
              </h1>
              <p className="text-gray-600">
                Fill in the details below to {id ? 'update' : 'create'} your event
              </p>
            </div>
          </div>

          {/* Loading State for Edit Mode */}
          {isLoadingData ? (
            <div className="flex flex-col items-center justify-center py-20">
              <svg className="animate-spin h-16 w-16 text-green-600 mb-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <p className="text-gray-600 text-lg font-medium">Loading event data...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            {backendErrors.length > 0 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {backendErrors.map((error, index) => (
                        <li key={index} className="text-sm text-red-700">{error}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBackendErrors([])}
                    className="text-red-400 hover:text-red-600"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                Event Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                {...register('name', {
                  required: 'Event name is required',
                })}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all shadow-sm ${
                  errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                }`}
                placeholder="Enter event name"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                {...register('description')}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none resize-none transition-all shadow-sm ${
                  errors.description ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                }`}
                placeholder="Describe your event"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="startTime" className="block text-sm font-semibold text-gray-700 mb-2">
                  Start Time <span className="text-red-500">*</span>
                </label>
                <input
                  id="startTime"
                  type="datetime-local"
                  min={new Date().toISOString().slice(0, 16)}
                  {...register('startTime', {
                    required: 'Start time is required',
                  })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all shadow-sm ${
                    errors.startTime ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                />
                {errors.startTime && (
                  <p className="text-red-500 text-sm mt-1">{errors.startTime.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="endTime" className="block text-sm font-semibold text-gray-700 mb-2">
                  End Time <span className="text-red-500">*</span>
                </label>
                <input
                  id="endTime"
                  type="datetime-local"
                  min={new Date().toISOString().slice(0, 16)}
                  {...register('endTime', {
                    required: 'End time is required',
                    validate: (value, formValues) => {
                      if (new Date(value) <= new Date(formValues.startTime)) {
                        return 'End time must be after start time';
                      }
                      return true;
                    },
                  })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all shadow-sm ${
                    errors.endTime ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                />
                {errors.endTime && (
                  <p className="text-red-500 text-sm mt-1">{errors.endTime.message}</p>
                )}
              </div>
            </div>

            {isCheckingOverlap && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-sm text-blue-700">Checking for overlapping events...</span>
              </div>
            )}

            {overlapWarning && !isCheckingOverlap && (
              <div className="flex items-start gap-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <p className="text-sm font-medium text-yellow-800">Warning: Event Overlap Detected</p>
                  <p className="text-sm text-yellow-700 mt-1">{overlapWarning}</p>
                  <p className="text-xs text-yellow-600 mt-2">You can still create this event, but it will overlap with an existing event.</p>
                </div>
              </div>
            )}

            <Controller
              name="categories"
              control={control}
              rules={{
                validate: (value) =>
                  value.length > 0 || 'Please select at least one category',
              }}
              render={({ field }) => (
                <MultiSelect
                  label="Categories"
                  options={Array.isArray(categories) ? categories.map(cat => ({ value: cat.id, label: cat.name })) : []}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select event categories"
                  error={errors.categories?.message}
                />
              )}
            />

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="flex-1"
              >
                {id ? 'Update' : 'Create'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/')}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventForm;
