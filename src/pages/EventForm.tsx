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
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);
  const [isCheckingOverlap, setIsCheckingOverlap] = useState(false);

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
      start_time: '',
      end_time: '',
      category_id: [],
    },
  });

  // Watch start and end time for overlap checking
  const start_time = watch('start_time');
  const end_time = watch('end_time');

  // Load categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        console.log('Fetching categories in EventForm...');
        const response = await getAllCategories();
        console.log('Categories response in EventForm:', response);
        if (response && response.data) {
          console.log('Setting categories in EventForm:', response.data);
          setCategories(response.data);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Check for overlap when start or end time changes
  useEffect(() => {
    const checkOverlap = async () => {
      // Only check if both times are filled
      if (!start_time || !end_time) {
        setOverlapWarning(null);
        return;
      }

      // Validate that end time is after start time
      if (new Date(end_time) <= new Date(start_time)) {
        setOverlapWarning(null);
        return;
      }

      setIsCheckingOverlap(true);
      try {
        const payload = {
          start_time: new Date(start_time).toISOString(),
          end_time: new Date(end_time).toISOString(),
          ...(id && { event_id: id }), // Include event_id when editing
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

    // Debounce the overlap check
    const timeoutId = setTimeout(() => {
      checkOverlap();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [start_time, end_time, id]);

  // Load event data if editing
  useEffect(() => {
    if (id) {
      const loadEvent = async () => {
        try {
          const response = await getEvent(id);
          if (response && response.data) {
            const event = response.data;
            const formData: EventFormData = {
              name: event.name,
              description: event.description,
              start_time: event.start_time,
              end_time: event.end_time,
              category_id: event.categories,
            };
            reset(formData);
          } else {
            navigate('/');
          }
        } catch (error) {
          console.error('Error loading event:', error);
          navigate('/');
        }
      };
      loadEvent();
    }
  }, [id, navigate, reset]);

  const onFormSubmit = async (data: EventFormData) => {
    setIsLoading(true);

    try {
      if (id) {
        // Update existing event
        await updateEvent({ id, ...data });
      } else {
        // Create new event
        await createEvent(data);
      }
      navigate('/');
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 md:p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {id ? 'Edit Event' : 'Create Event'}
            </h1>
            <p className="text-gray-600">
              Fill in the details below to {id ? 'update' : 'create'} your event
            </p>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            {/* Event Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Event Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                {...register('name', {
                  required: 'Event name is required',
                })}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter event name"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-red-500"></span>
              </label>
              <textarea
                id="description"
                rows={4}
                {...register('description')}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Describe your event"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
              )}
            </div>

            {/* Start and End Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time <span className="text-red-500">*</span>
                </label>
                <input
                  id="start_time"
                  type="datetime-local"
                  {...register('start_time', {
                    required: 'Start time is required',
                  })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                    errors.start_time ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.start_time && (
                  <p className="text-red-500 text-sm mt-1">{errors.start_time.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="end_time" className="block text-sm font-medium text-gray-700 mb-2">
                  End Time <span className="text-red-500">*</span>
                </label>
                <input
                  id="end_time"
                  type="datetime-local"
                  {...register('end_time', {
                    required: 'End time is required',
                    validate: (value, formValues) => {
                      if (new Date(value) <= new Date(formValues.start_time)) {
                        return 'End time must be after start time';
                      }
                      return true;
                    },
                  })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                    errors.end_time ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.end_time && (
                  <p className="text-red-500 text-sm mt-1">{errors.end_time.message}</p>
                )}
              </div>
            </div>

            {/* Overlap Warning */}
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

            {/* Categories Multi-Select */}
            <Controller
              name="category_id"
              control={control}
              rules={{
                validate: (value) =>
                  value.length > 0 || 'Please select at least one category',
              }}
              render={({ field }) => (
                <MultiSelect
                  label="Categories"
                  options={Array.isArray(categories) ? categories.map(cat => ({ value: cat._id, label: cat.name })) : []}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select event categories"
                  error={errors.category_id?.message}
                />
              )}
            />

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                className="flex-1"
              >
                {id ? 'Update Event' : 'Create Event'}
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
        </div>
      </div>
    </div>
  );
};

export default EventForm;
