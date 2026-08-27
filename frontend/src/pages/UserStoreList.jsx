import React, { useEffect, useState, useCallback } from 'react';
import { Search, MapPin } from 'lucide-react';
import { getStoresApi, submitRatingApi } from '../api/storeApi';
import StarRating from '../components/StarRating';

const UserStoreList = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getStoresApi({ search, sortBy, order });
      setStores(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores.');
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, order]);

  useEffect(() => {
    const timer = setTimeout(fetchStores, 300); // debounce search typing
    return () => clearTimeout(timer);
  }, [fetchStores]);

  const handleRate = async (storeId, value) => {
    setSavingId(storeId);
    try {
      await submitRatingApi(storeId, value);
      setStores((prev) =>
        prev.map((s) => {
          if (s.id !== storeId) return s;
          const prevTotal = s.totalRatings;
          const hadRating = s.userSubmittedRating !== null;
          const newTotal = hadRating ? prevTotal : prevTotal + 1;
          const prevSum = (s.overallRating || 0) * prevTotal;
          const newSum = hadRating ? prevSum - s.userSubmittedRating + value : prevSum + value;
          const newAvg = newTotal > 0 ? Number((newSum / newTotal).toFixed(1)) : value;
          return { ...s, userSubmittedRating: value, totalRatings: newTotal, overallRating: newAvg };
        })
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold">Browse stores</h1>

        <div className="flex gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or address"
              className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md w-64 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
          <select
            value={`${sortBy}:${order}`}
            onChange={(e) => {
              const [sb, o] = e.target.value.split(':');
              setSortBy(sb);
              setOrder(o);
            }}
            className="text-sm border border-gray-300 rounded-md px-2 focus:ring-2 focus:ring-brand-500 focus:outline-none"
          >
            <option value="name:asc">Name (A–Z)</option>
            <option value="name:desc">Name (Z–A)</option>
            <option value="overallRating:desc">Rating (High–Low)</option>
            <option value="overallRating:asc">Rating (Low–High)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</div>
      )}

      {loading ? (
        <p className="text-gray-500 text-sm">Loading stores…</p>
      ) : stores.length === 0 ? (
        <p className="text-gray-500 text-sm">No stores match your search.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stores.map((store) => (
            <div key={store.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-1">{store.name}</h2>
              <p className="flex items-start gap-1.5 text-sm text-gray-500 mb-3">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {store.address}
              </p>

              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600">Overall rating</span>
                <span className="text-sm font-medium">
                  {store.overallRating !== null ? `${store.overallRating} / 5` : 'No ratings yet'}
                </span>
              </div>

              <div className="border-t border-gray-100 pt-3">
                <p className="text-xs text-gray-500 mb-1.5">
                  {store.userSubmittedRating ? 'Your rating (tap to change)' : 'Tap to rate this store'}
                </p>
                <StarRating
                  currentRating={store.userSubmittedRating || 0}
                  onRatingSubmit={(value) => handleRate(store.id, value)}
                />
                {savingId === store.id && <p className="text-xs text-brand-600 mt-1">Saving…</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserStoreList;
