import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../context/AuthContext';
import { updateProfileApi, changePasswordApi } from '../../api/auth';
import { toast } from 'sonner';
import { User, Camera, Lock } from 'lucide-react';
import { useState } from 'react';
import { getErrorMessage } from '../../utils/helpers';

const profileSchema = z.object({
  name:  z.string().min(2),
  phone: z.string().optional(),
  businessName:     z.string().optional(),
  businessType:     z.string().optional(),
  organizationName: z.string().optional(),
  ngoDescription:   z.string().optional(),
  vehicleType:      z.string().optional(),
  availability:     z.string().optional(),
  'address.city':   z.string().optional(),
  'address.state':  z.string().optional(),
  emailNotifications: z.boolean().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(6),
});

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile,    setAvatarFile]    = useState(null);

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name:             user?.name || '',
      phone:            user?.phone || '',
      businessName:     user?.businessName || '',
      businessType:     user?.businessType || '',
      organizationName: user?.organizationName || '',
      ngoDescription:   user?.ngoDescription || '',
      vehicleType:      user?.vehicleType || '',
      availability:     user?.availability || '',
      'address.city':   user?.address?.city || '',
      'address.state':  user?.address?.state || '',
      emailNotifications: user?.emailNotifications ?? true,
    },
  });

  const { register: regPw, handleSubmit: handlePw, reset: resetPw, formState: { isSubmitting: isPwSubmitting } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const onProfileSubmit = async (data) => {
    const formData = new FormData();
    formData.append('name',  data.name);
    formData.append('phone', data.phone || '');
    formData.append('businessName',     data.businessName || '');
    formData.append('businessType',     data.businessType || '');
    formData.append('organizationName', data.organizationName || '');
    formData.append('ngoDescription',   data.ngoDescription || '');
    formData.append('vehicleType',      data.vehicleType || '');
    formData.append('availability',     data.availability || '');
    formData.append('address', JSON.stringify({ city: data['address.city'] || '', state: data['address.state'] || '' }));
    formData.append('emailNotifications', data.emailNotifications || false);
    if (avatarFile) formData.append('avatar', avatarFile);

    try {
      const res = await updateProfileApi(formData);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      await changePasswordApi(data);
      toast.success('Password changed!');
      resetPw();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      {/* Profile form */}
      <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-6 mb-8">
        <div className="card p-6">
          {/* Avatar */}
          <div className="flex items-center gap-5 mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
                {avatarPreview || user?.avatar ? (
                  <img src={avatarPreview || user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary-700 text-2xl font-bold">{user?.name?.[0]?.toUpperCase()}</span>
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
                <Camera className="w-3.5 h-3.5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>
            <div>
              <p className="font-semibold text-gray-900">{user?.name}</p>
              <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
              <span className={`badge text-xs mt-1 ${user?.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {user?.isVerified ? '✓ Verified' : 'Pending Verification'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Full Name *</label>
                <input type="text" className="form-input" {...register('name')} />
              </div>
              <div>
                <label className="form-label">Phone</label>
                <input type="tel" className="form-input" {...register('phone')} />
              </div>
              <div>
                <label className="form-label">City</label>
                <input type="text" className="form-input" {...register('address.city')} />
              </div>
              <div>
                <label className="form-label">State</label>
                <input type="text" className="form-input" {...register('address.state')} />
              </div>
            </div>

            {user?.role === 'donor' && (
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                <div>
                  <label className="form-label">Business Name</label>
                  <input type="text" className="form-input" {...register('businessName')} />
                </div>
                <div>
                  <label className="form-label">Business Type</label>
                  <select className="form-input" {...register('businessType')}>
                    <option value="">Select</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="hotel">Hotel</option>
                    <option value="cafe">Cafe</option>
                    <option value="hostel">Hostel</option>
                    <option value="event_organizer">Event Organizer</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {user?.role === 'ngo' && (
              <div className="space-y-4 pt-3 border-t border-gray-100">
                <div>
                  <label className="form-label">Organization Name</label>
                  <input type="text" className="form-input" {...register('organizationName')} />
                </div>
                <div>
                  <label className="form-label">About Your NGO</label>
                  <textarea rows={3} className="form-input" {...register('ngoDescription')} />
                </div>
              </div>
            )}

            {user?.role === 'volunteer' && (
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                <div>
                  <label className="form-label">Vehicle Type</label>
                  <select className="form-input" {...register('vehicleType')}>
                    <option value="">Select</option>
                    <option value="bike">Bike</option>
                    <option value="car">Car</option>
                    <option value="van">Van</option>
                    <option value="walk">Walk</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Availability</label>
                  <input type="text" className="form-input" placeholder="e.g. Weekends" {...register('availability')} />
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer pt-2">
              <input type="checkbox" className="rounded accent-primary-600" {...register('emailNotifications')} />
              <span className="text-sm text-gray-700">Receive email notifications</span>
            </label>
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary py-2.5 px-6">
          {isSubmitting ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      {/* Change password */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-gray-600" />
          <h2 className="font-semibold text-gray-900">Change Password</h2>
        </div>
        <form onSubmit={handlePw(onPasswordSubmit)} className="space-y-4">
          <div>
            <label className="form-label">Current Password</label>
            <input type="password" className="form-input" {...regPw('currentPassword')} />
          </div>
          <div>
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" placeholder="Min. 6 characters" {...regPw('newPassword')} />
          </div>
          <button type="submit" disabled={isPwSubmitting} className="btn-secondary py-2 px-4 text-sm">
            {isPwSubmitting ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
