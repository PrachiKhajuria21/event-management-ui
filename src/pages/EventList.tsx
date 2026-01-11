import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Event } from '../types/event';
import type { Category } from '../types/category';
import Button from '../components/Button';
import { getAllCategories } from '../services/category';
import { getAllEvents, deleteEvent } from '../services/event';

const EventList: React.FC = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  // Load categories and events from API
  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        console.log('Fetching categories...');
        const categoryResponse = await getAllCategories();
        console.log('Category response:', categoryResponse);
        if (isMounted && categoryResponse && categoryResponse.data) {
          console.log('Setting categories:', categoryResponse.data);
          setCategories(categoryResponse.data);
        }
        
        const eventResponse = await getAllEvents();
        console.log('Events response:', eventResponse);
        if (isMounted && eventResponse && eventResponse.data && eventResponse.data.data) {
          const backendEvents = eventResponse.data.data;
          console.log('Backend events:', backendEvents);
          
          // Transform backend format to frontend format
          const transformedEvents: Event[] = backendEvents.map((backendEvent: any) => ({
            id: backendEvent._id,
            name: backendEvent.name,
            description: backendEvent.description,
            startTime: backendEvent.start_time,
            endTime: backendEvent.end_time,
            categories: backendEvent.category_id.map((cat: any) => cat._id),
          }));
          
          console.log('Transformed events:', transformedEvents);
          setEvents(transformedEvents);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error loading data:', error);
        }
      }
    };
    fetchData();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(id);
        // Refresh events list
        const eventResponse = await getAllEvents();
        if (eventResponse && eventResponse.data && eventResponse.data.data) {
          const backendEvents = eventResponse.data.data;
          const transformedEvents: Event[] = backendEvents.map((backendEvent: any) => ({
            id: backendEvent._id,
            name: backendEvent.name,
            description: backendEvent.description,
            startTime: backendEvent.start_time,
            endTime: backendEvent.end_time,
            categories: backendEvent.category_id.map((cat: any) => cat._id),
          }));
          setEvents(transformedEvents);
        }
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Failed to delete event. Please try again.');
      }
    }
  };

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategories.length === 0 ||
      event.categories.some((cat) => selectedCategories.includes(cat));

    return matchesSearch && matchesCategory;
  });

  const formatDateTime = (dateString: string) => {
    if (!dateString) return 'Invalid Date';
    
    try {
      const date = new Date(dateString);
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.error('Invalid date string:', dateString);
        return 'Invalid Date';
      }
      
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.error('Error formatting date:', dateString, error);
      return 'Invalid Date';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Events</h1>
              <p className="text-gray-600 mt-1">Manage and view all your events</p>
            </div>
            <Button onClick={() => navigate('/create')} variant="primary">
              + Create Event
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
          
          {/* Search */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Category Filters */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Categories</p>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(categories) && categories.map((category) => (
                <button
                  key={category._id}
                  onClick={() => toggleCategory(category._id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategories.includes(category._id)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
            {selectedCategories.length > 0 && (
              <button
                onClick={() => setSelectedCategories([])}
                className="text-sm text-blue-600 hover:text-blue-700 mt-3"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-gray-400 mb-4">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-600 mb-6">
              {events.length === 0
                ? 'Get started by creating your first event'
                : 'Try adjusting your filters'}
            </p>
            {events.length === 0 && (
              <Button onClick={() => navigate('/create')} variant="primary">
                Create Event
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 overflow-hidden"
              >
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-1">
                    {event.name}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {event.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">Start:</span>
                      <span className="ml-1">{formatDateTime(event.startTime)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium">End:</span>
                      <span className="ml-1">{formatDateTime(event.endTime)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {Array.isArray(event.categories) && event.categories.map((categoryId) => {
                      const category = Array.isArray(categories) ? categories.find(cat => cat._id === categoryId) : null;
                      return (
                        <span
                          key={categoryId}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded"
                        >
                          {category ? category.name : categoryId}
                        </span>
                      );
                    })}
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => navigate(`/edit/${event.id}`)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(event.id)}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Count */}
        {filteredEvents.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-600">
            Showing {filteredEvents.length} of {events.length} event{events.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventList;
