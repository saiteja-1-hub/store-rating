import React, { useEffect, useState } from 'react';
import { Star, Users, MapPin } from 'lucide-react';
import { getOwnerDashboardApi } from '../api/storeApi';
import StarRating from '../components/StarRating';

const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getOwnerDashboardApi();
        setData(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="text-center text-gray-500 mt-12">Loading…</p>;

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-12 px-4">
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">{error}</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">{data.store.name}</h1>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
            <Star className="w-4 h-4" /> Average rating
          </p>
          <div className="flex items-center gap-3">
            <StarRating currentRating={Math.round(data.averageRating || 0)} readOnly size="w-6 h-6" />
            <span className="text-xl font-semibold">
              {data.averageRating !== null ? `${data.averageRating} / 5` : 'No ratings yet'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
            <Users className="w-4 h-4" /> Total ratings submitted
          </p>
          <p className="text-2xl font-semibold">{data.totalRatings}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-8">
        <p className="flex items-start gap-1.5 text-sm text-gray-500">
          <MapPin className="w-4 h-4 mt-0.5" /> {data.store.address}
        </p>
      </div>

      <h2 className="text-lg font-semibold mb-3">Customer feedback</h2>
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Rating</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.raters.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  No ratings have been submitted yet.
                </td>
              </tr>
            ) : (
              data.raters.map((r) => (
                <tr key={r.ratingId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{r.user.name}</td>
                  <td className="px-4 py-3">{r.user.email}</td>
                  <td className="px-4 py-3">
                    <StarRating currentRating={r.value} readOnly size="w-4 h-4" />
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(r.submittedAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerDashboard;
