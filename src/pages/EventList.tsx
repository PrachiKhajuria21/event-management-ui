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
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);

  // Load categories on mount
  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        console.log('Fetching categories...');
        const categoryResponse = await getAllCategories();
        console.log('Category response:', categoryResponse);
        if (isMounted && categoryResponse && categoryResponse.data) {
          console.log('Setting categories:', categoryResponse.data);
          setCategories(categoryResponse.data);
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

  // Load events when page changes
  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      setIsLoading(true);
      try {
        const eventResponse = await getAllEvents(currentPage);
        console.log('Events response:', eventResponse);
        if (isMounted && eventResponse && eventResponse.data && eventResponse.data.data) {
          const backendEvents = eventResponse.data.data;
          const total = eventResponse.data.total || 0;
          console.log('Backend events:', backendEvents, 'Total:', total);

          // Transform backend format to frontend format
          const transformedEvents: Event[] = backendEvents.map((backendEvent: any) => ({
            id: backendEvent.id,
            name: backendEvent.name,
            description: backendEvent.description,
            startTime: backendEvent.start_time,
            endTime: backendEvent.end_time,
            categories: backendEvent.categories.map((cat: any) => cat.id),
          }));

          console.log('Transformed events:', transformedEvents);
          setEvents(transformedEvents);
          setTotalEvents(total);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error loading events:', error);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    fetchEvents();

    return () => {
      isMounted = false;
    };
  }, [currentPage]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleDelete = async (id: string) => {
    console.log('Deleting event with ID:', id);
    if (!id) {
      console.error('Event ID is undefined!');
      alert('Cannot delete event: Invalid event ID');
      return;
    }

    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(id);
        // Refresh events list for current page
        const eventResponse = await getAllEvents(currentPage);
        if (eventResponse && eventResponse.data && eventResponse.data.data) {
          const backendEvents = eventResponse.data.data;
          const total = eventResponse.data.total || 0;
          const transformedEvents: Event[] = backendEvents.map((backendEvent: any) => ({
            id: backendEvent.id,
            name: backendEvent.name,
            description: backendEvent.description,
            startTime: backendEvent.start_time,
            endTime: backendEvent.end_time,
            categories: backendEvent.categories.map((cat: any) => cat.id),
          }));
          setEvents(transformedEvents);
          setTotalEvents(total);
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

  // Calculate total pages from backend total
  const eventsPerPage = 10; // Backend is using LIMIT 10
  const totalPages = Math.ceil(totalEvents / eventsPerPage);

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
      <div className="bg-gradient-to-r from-green-600 to-emerald-700 shadow-lg border-b border-green-700">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white">Events</h1>
              <p className="text-green-100 mt-1">Manage and view all your events</p>
            </div>
            <Button onClick={() => navigate('/create')} variant="primary">
              + Create Event
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <svg className="animate-spin h-16 w-16 text-green-600 mb-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <p className="text-gray-600 text-lg font-medium">Loading events...</p>
          </div>
        ) : (
          <>
            {/* Category Filters */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border border-gray-200">
              <h2 className="text-md font-bold text-gray-700 mb-3">Categories</h2>

              <div className="flex flex-wrap gap-2">
                {Array.isArray(categories) &&
                  categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => toggleCategory(category.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md ${selectedCategories.includes(category.id)
                          ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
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
                  className="text-sm text-green-600 hover:text-green-800 mt-3 cursor-pointer font-medium"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Events Grid */}
            {filteredEvents.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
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
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.map((event) => (
                    <div
                      key={event.id}
                      className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden transform hover:-translate-y-1"
                    >
                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-1">
                          {event.name}
                        </h3>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {event.description}
                        </p>

                        <div className="space-y-2 mb-4">
                          <div className="text-sm text-gray-600">
                            <strong>Start:</strong> {formatDateTime(event.startTime)}
                          </div>
                          <div className="text-sm text-gray-600">
                            <strong>End:</strong> {formatDateTime(event.endTime)}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {Array.isArray(event.categories) &&
                            event.categories.map((categoryId) => {
                              const category = categories?.find((c) => c.id === categoryId);
                              return (
                                <span
                                  key={categoryId}
                                  className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full"
                                >
                                  {category?.name || categoryId}
                                </span>
                              );
                            })}
                        </div>

                        <div className="flex gap-2 pt-4 border-t border-gray-200">
                          <button
                            onClick={() => navigate(`/edit/${event.id}`)}
                            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-sm font-medium"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(event.id)}
                            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-medium transition-colors"
                    >
                      Previous
                    </button>

                    <div className="flex gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors ${currentPage === page
                              ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white'
                              : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-medium transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}

                {/* Results Count */}
                <div className="mt-6 text-center text-sm text-gray-600">
                  Page {currentPage} of {totalPages} - Total: {totalEvents} event{totalEvents !== 1 ? 's' : ''}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>

  );
};

export default EventList;
