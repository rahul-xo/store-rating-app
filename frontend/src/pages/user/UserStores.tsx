import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

const UserStores = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState<any>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState('');

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/stores', { params: { search, sortBy, order } });
      setStores(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [sortBy, order]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setOrder('asc');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStores();
  };

  const openRatingModal = (store: any) => {
    setSelectedStore(store);
    setRatingValue(store.userRating || 5);
    setRatingError('');
    setIsModalOpen(true);
  };

  const submitRating = async () => {
    if (!selectedStore) return;
    setSubmittingRating(true);
    setRatingError('');
    try {
      if (selectedStore.userRating) {
        // update
        await api.patch(`/user/ratings/${selectedStore.storeId}`, { rating: ratingValue });
      } else {
        // create
        await api.post('/user/ratings', { storeId: selectedStore.storeId, rating: ratingValue });
      }
      setIsModalOpen(false);
      fetchStores(); // refresh list
    } catch (error: any) {
      setRatingError(error.response?.data?.error || 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Browse Stores</h1>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
        <form onSubmit={handleSearchSubmit} className="flex space-x-2">
          <input
            type="text"
            placeholder="Search stores..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-900 transition-colors">
            Search
          </button>
        </form>
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading stores...</div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['name', 'address', 'overallRating'].map((col) => (
                  <th 
                    key={col} 
                    onClick={() => handleSort(col)}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  >
                    {col === 'overallRating' ? 'Overall Rating' : col} {sortBy === col ? (order === 'asc' ? '↑' : '↓') : ''}
                  </th>
                ))}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Your Rating</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stores.map((store) => (
                <tr key={store.storeId} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{store.storeName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs">{store.address}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold">{store.overallRating ? store.overallRating.toFixed(1) : '0'}</span>
                      <StarRating value={Math.round(store.overallRating)} readonly />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {store.userRating ? (
                      <div className="flex items-center space-x-2 text-indigo-600">
                        <StarRating value={store.userRating} readonly />
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">Not rated</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => openRatingModal(store)}
                      className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded-md"
                    >
                      {store.userRating ? 'Edit Rating' : 'Rate'}
                    </button>
                  </td>
                </tr>
              ))}
              {stores.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No stores found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && selectedStore && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {selectedStore.userRating ? 'Update Rating' : 'Rate Store'}
            </h3>
            <p className="text-sm text-gray-500 mb-6">Rate your experience at {selectedStore.storeName}</p>
            
            {ratingError && (
              <div className="bg-red-50 text-red-500 text-sm p-3 rounded-md mb-4">
                {ratingError}
              </div>
            )}

            <div className="flex justify-center mb-8">
              <StarRating value={ratingValue} onChange={setRatingValue} />
            </div>

            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="bg-white px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={submitRating}
                disabled={submittingRating}
                className="bg-indigo-600 px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submittingRating ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStores;
