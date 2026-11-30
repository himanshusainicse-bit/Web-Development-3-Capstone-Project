/**
 * Format a date to a human-readable string.
 */
export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-IN', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
    hour:  '2-digit',
    minute:'2-digit',
  });
};

/**
 * Returns how much time is left until a date (e.g. "2h 30m left").
 */
export const timeLeft = (date) => {
  if (!date) return '';
  const diff = new Date(date) - new Date();
  if (diff <= 0) return 'Expired';
  const hours   = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 24) return `${Math.floor(hours / 24)}d left`;
  if (hours > 0)  return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
};

/**
 * Map donation status to Tailwind badge colour.
 */
export const statusColor = (status) => {
  const map = {
    available:  'bg-green-100 text-green-800',
    requested:  'bg-yellow-100 text-yellow-800',
    approved:   'bg-blue-100 text-blue-800',
    picked_up:  'bg-purple-100 text-purple-800',
    delivered:  'bg-primary-100 text-primary-800',
    expired:    'bg-gray-100 text-gray-600',
    cancelled:  'bg-red-100 text-red-700',
    pending:    'bg-yellow-100 text-yellow-800',
    rejected:   'bg-red-100 text-red-700',
    unassigned: 'bg-orange-100 text-orange-800',
    assigned:   'bg-blue-100 text-blue-800',
    in_progress:'bg-purple-100 text-purple-800',
    completed:  'bg-green-100 text-green-800',
    failed:     'bg-red-100 text-red-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
};

/**
 * Capitalise and format a snake_case string for display.
 */
export const formatLabel = (str) => {
  if (!str) return '';
  return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

/**
 * Extract an error message from an Axios error response.
 */
export const getErrorMessage = (err) => {
  return err?.response?.data?.message || err?.message || 'Something went wrong';
};

/**
 * Category options for dropdowns.
 */
export const FOOD_CATEGORIES = [
  { value: 'cooked_meal',       label: 'Cooked Meal' },
  { value: 'raw_groceries',     label: 'Raw Groceries' },
  { value: 'bakery',            label: 'Bakery & Bread' },
  { value: 'beverages',         label: 'Beverages' },
  { value: 'dairy',             label: 'Dairy Products' },
  { value: 'fruits_vegetables', label: 'Fruits & Vegetables' },
  { value: 'packaged_food',     label: 'Packaged Food' },
  { value: 'other',             label: 'Other' },
];

export const QUANTITY_UNITS = ['kg', 'liters', 'portions', 'packets', 'boxes', 'pieces'];
