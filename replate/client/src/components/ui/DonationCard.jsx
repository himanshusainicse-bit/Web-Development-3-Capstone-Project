import { Link } from 'react-router-dom';
import { Clock, MapPin, Package, Leaf } from 'lucide-react';
import { statusColor, formatLabel, timeLeft } from '../../utils/helpers';

export default function DonationCard({ donation, actions }) {
  const img = donation.images?.[0]?.url;

  return (
    <div className="card overflow-hidden hover:shadow-card-hover transition-shadow">
      {/* Image */}
      <div className="relative h-44 bg-gray-100">
        {img ? (
          <img src={img} alt={donation.foodName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Leaf className="w-12 h-12 text-gray-300" />
          </div>
        )}
        {/* Status badge */}
        <span className={`absolute top-2 right-2 badge text-xs font-semibold ${statusColor(donation.status)}`}>
          {formatLabel(donation.status)}
        </span>
        {/* Category tag */}
        <span className="absolute top-2 left-2 badge bg-white/80 text-gray-700 backdrop-blur-sm text-xs">
          {formatLabel(donation.category)}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 truncate">{donation.foodName}</h3>

        <p className="text-xs text-gray-500 mt-0.5 truncate">
          {donation.donor?.businessName || donation.donor?.name}
        </p>

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <Package className="w-3.5 h-3.5 text-gray-400" />
            {donation.quantity?.value} {donation.quantity?.unit}
            {donation.servings > 1 && ` · ~${donation.servings} servings`}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <MapPin className="w-3.5 h-3.5 text-gray-400" />
            {donation.pickupAddress?.city}, {donation.pickupAddress?.state}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span className={donation.status === 'available' ? 'text-orange-600 font-medium' : 'text-gray-500'}>
              {timeLeft(donation.expiryTime)}
            </span>
          </div>
        </div>

        {/* Dietary tags */}
        {(donation.dietaryInfo?.isVegetarian || donation.dietaryInfo?.isVegan || donation.dietaryInfo?.isHalal) && (
          <div className="flex flex-wrap gap-1 mt-3">
            {donation.dietaryInfo.isVegan      && <span className="badge bg-green-100 text-green-700 text-xs">Vegan</span>}
            {donation.dietaryInfo.isVegetarian && !donation.dietaryInfo.isVegan && <span className="badge bg-lime-100 text-lime-700 text-xs">Veg</span>}
            {donation.dietaryInfo.isHalal      && <span className="badge bg-teal-100 text-teal-700 text-xs">Halal</span>}
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <Link
            to={`/browse/${donation._id}`}
            className="flex-1 text-center btn-secondary text-sm py-1.5"
          >
            View Details
          </Link>
          {actions}
        </div>
      </div>
    </div>
  );
}
