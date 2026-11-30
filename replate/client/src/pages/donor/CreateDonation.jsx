import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { createDonationApi } from '../../api/donations';
import { FOOD_CATEGORIES, QUANTITY_UNITS, getErrorMessage } from '../../utils/helpers';
import { Upload, X, Plus } from 'lucide-react';
import { useState } from 'react';

const schema = z.object({
  foodName:        z.string().min(2, 'Food name is required'),
  category:        z.string().min(1, 'Category is required'),
  description:     z.string().optional(),
  quantityValue:   z.coerce.number().min(1, 'Quantity must be at least 1'),
  quantityUnit:    z.string().min(1, 'Unit is required'),
  servings:        z.coerce.number().min(1).optional(),
  preparationTime: z.string().min(1, 'Preparation time is required'),
  expiryTime:      z.string().min(1, 'Expiry time is required'),
  street:   z.string().min(1, 'Street is required'),
  city:     z.string().min(1, 'City is required'),
  state:    z.string().min(1, 'State is required'),
  pincode:  z.string().min(1, 'Pincode is required'),
  landmark: z.string().optional(),
  isVegetarian: z.boolean().optional(),
  isVegan:      z.boolean().optional(),
  isHalal:      z.boolean().optional(),
  containsNuts: z.boolean().optional(),
});

export default function CreateDonation() {
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { quantityUnit: 'kg', isVegetarian: false, isVegan: false, isHalal: false, containsNuts: false },
  });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 4) { toast.error('Maximum 4 images allowed'); return; }
    setImages((prev) => [...prev, ...files]);
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviews((prev) => [...prev, ev.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const removeImage = (i) => {
    setImages((p) => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('foodName',    data.foodName);
    formData.append('category',    data.category);
    formData.append('description', data.description || '');
    formData.append('quantity',    JSON.stringify({ value: data.quantityValue, unit: data.quantityUnit }));
    formData.append('servings',    data.servings || 1);
    formData.append('preparationTime', data.preparationTime);
    formData.append('expiryTime',      data.expiryTime);
    formData.append('pickupAddress', JSON.stringify({
      street: data.street, city: data.city, state: data.state,
      pincode: data.pincode, landmark: data.landmark || '',
    }));
    formData.append('dietaryInfo', JSON.stringify({
      isVegetarian: data.isVegetarian || false,
      isVegan:      data.isVegan      || false,
      isHalal:      data.isHalal      || false,
      containsNuts: data.containsNuts || false,
    }));
    images.forEach((img) => formData.append('images', img));

    try {
      await createDonationApi(formData);
      toast.success('Donation listed successfully!');
      navigate('/donor/donations');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Post a Donation</h1>
        <p className="text-gray-500 text-sm mt-1">List your surplus food for nearby NGOs to request</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Food Info */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Food Details</h2>

          <div>
            <label className="form-label">Food Name *</label>
            <input type="text" className="form-input" placeholder="e.g. Dal Makhani, Biryani, Bread Rolls" {...register('foodName')} />
            {errors.foodName && <p className="form-error">{errors.foodName.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Category *</label>
              <select className="form-input" {...register('category')}>
                <option value="">Select category</option>
                {FOOD_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              {errors.category && <p className="form-error">{errors.category.message}</p>}
            </div>
            <div>
              <label className="form-label">Approx. Servings</label>
              <input type="number" min={1} className="form-input" placeholder="e.g. 20" {...register('servings')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Quantity *</label>
              <input type="number" min={1} className="form-input" placeholder="e.g. 10" {...register('quantityValue')} />
              {errors.quantityValue && <p className="form-error">{errors.quantityValue.message}</p>}
            </div>
            <div>
              <label className="form-label">Unit *</label>
              <select className="form-input" {...register('quantityUnit')}>
                {QUANTITY_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea rows={3} className="form-input" placeholder="Any additional information about the food…" {...register('description')} />
          </div>
        </div>

        {/* Time */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Timing</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Prepared At *</label>
              <input type="datetime-local" className="form-input" {...register('preparationTime')} />
              {errors.preparationTime && <p className="form-error">{errors.preparationTime.message}</p>}
            </div>
            <div>
              <label className="form-label">Expires At *</label>
              <input type="datetime-local" className="form-input" {...register('expiryTime')} />
              {errors.expiryTime && <p className="form-error">{errors.expiryTime.message}</p>}
            </div>
          </div>
        </div>

        {/* Pickup Address */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Pickup Address</h2>
          <div>
            <label className="form-label">Street *</label>
            <input type="text" className="form-input" placeholder="House/shop no, street name" {...register('street')} />
            {errors.street && <p className="form-error">{errors.street.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">City *</label>
              <input type="text" className="form-input" placeholder="Delhi" {...register('city')} />
              {errors.city && <p className="form-error">{errors.city.message}</p>}
            </div>
            <div>
              <label className="form-label">State *</label>
              <input type="text" className="form-input" placeholder="Delhi" {...register('state')} />
              {errors.state && <p className="form-error">{errors.state.message}</p>}
            </div>
            <div>
              <label className="form-label">Pincode *</label>
              <input type="text" className="form-input" placeholder="110001" {...register('pincode')} />
              {errors.pincode && <p className="form-error">{errors.pincode.message}</p>}
            </div>
            <div>
              <label className="form-label">Landmark</label>
              <input type="text" className="form-input" placeholder="Near XYZ" {...register('landmark')} />
            </div>
          </div>
        </div>

        {/* Dietary */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-4">Dietary Information</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: 'isVegetarian', label: 'Vegetarian' },
              { key: 'isVegan',      label: 'Vegan' },
              { key: 'isHalal',      label: 'Halal' },
              { key: 'containsNuts', label: 'Contains Nuts' },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2 cursor-pointer p-3 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors">
                <input type="checkbox" className="rounded accent-primary-600" {...register(item.key)} />
                <span className="text-sm text-gray-700">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Images */}
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide mb-4">Photos (up to 4)</h2>
          <div className="flex flex-wrap gap-3">
            {previews.map((src, i) => (
              <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {previews.length < 4 && (
              <label className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 transition-colors">
                <Upload className="w-5 h-5 text-gray-400" />
                <span className="text-xs text-gray-400 mt-1">Add photo</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
              </label>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 py-2.5">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 py-2.5">
            {isSubmitting ? 'Posting…' : 'Post Donation'}
          </button>
        </div>
      </form>
    </div>
  );
}
