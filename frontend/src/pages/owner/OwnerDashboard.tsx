import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

const OwnerDashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('submittedAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/owner/dashboard');
        setData(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="text-center py-10">Loading dashboard...</div>;
  if (!data) return <div className="text-center py-10 text-red-500">Could not load store data.</div>;

  const sortedUsers = [...data.ratedUsers].sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];
    if (sortBy === 'submittedAt') {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    }
    if (valA < valB) return order === 'asc' ? -1 : 1;
    if (valA > valB) return order === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setOrder('desc');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Store Dashboard</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8 text-center max-w-lg mx-auto">
        <h2 className="text-lg font-medium text-gray-500 mb-2">Overall Average Rating</h2>
        <div className="flex items-center justify-center space-x-4">
          <span className="text-5xl font-extrabold text-gray-900">{data.averageRating ? data.averageRating.toFixed(1) : '0'}</span>
          <StarRating value={Math.round(data.averageRating)} readonly />
        </div>
        <p className="mt-4 text-sm text-gray-500">Based on {data.ratedUsers.length} reviews</p>
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Customer Ratings</h3>
        </div>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th onClick={() => handleSort('userName')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                Customer {sortBy === 'userName' ? (order === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th onClick={() => handleSort('rating')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                Rating {sortBy === 'rating' ? (order === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th onClick={() => handleSort('submittedAt')} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100">
                Date {sortBy === 'submittedAt' ? (order === 'asc' ? '↑' : '↓') : ''}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedUsers.map((r: any, idx: number) => (
              <tr key={idx} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{r.userName}</div>
                  <div className="text-sm text-gray-500">{r.userEmail}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StarRating value={r.rating} readonly />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(r.submittedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {sortedUsers.length === 0 && (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-500">No ratings yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerDashboard;
