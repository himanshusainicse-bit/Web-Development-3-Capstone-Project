import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Leaf, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { registerApi } from '../../api/auth';
import { getErrorMessage } from '../../utils/helpers';

const schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role:     z.enum(['donor', 'ngo', 'volunteer']),
  phone:    z.string().optional(),
  // Donor
  businessName: z.string().optional(),
  businessType: z.string().optional(),
  // NGO
  organizationName:   z.string().optional(),
  registrationNumber: z.string().optional(),
  ngoDescription:     z.string().optional(),
  // Volunteer
  vehicleType:  z.string().optional(),
  availability: z.string().optional(),
});

const ROLES = [
  { value: 'donor',     label: 'Food Donor',    desc: 'Restaurant, hotel, event organiser' },
  { value: 'ngo',       label: 'NGO / Charity',  desc: 'Charitable organisation' },
  { value: 'volunteer', label: 'Volunteer',      desc: 'Help with pickups & deliveries' },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: searchParams.get('role') || 'donor' },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    try {
      await registerApi(data);
      toast.success('Account created! An admin will verify it shortly.');
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 justify-center">
            <div className="bg-primary-600 text-white rounded-xl p-2">
              <Leaf className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              Re<span className="text-primary-600">Plate</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-6">Create your account</h1>
          <p className="text-gray-500 mt-1 text-sm">Join the food rescue movement</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Role selector */}
            <div>
              <label className="form-label">I am a…</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setValue('role', r.value)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      selectedRole === r.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    <div className="text-xs font-semibold">{r.label}</div>
                    <div className="text-xs opacity-70 mt-0.5">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Common fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="form-label">Full Name *</label>
                <input type="text" className="form-input" placeholder="Your name" {...register('name')} />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>

              <div>
                <label className="form-label">Email *</label>
                <input type="email" className="form-input" placeholder="you@example.com" {...register('email')} />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>

              <div>
                <label className="form-label">Phone</label>
                <input type="tel" className="form-input" placeholder="+91 9876543210" {...register('phone')} />
              </div>

              <div className="sm:col-span-2">
                <label className="form-label">Password *</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="form-input pr-10"
                    placeholder="Min. 6 characters"
                    {...register('password')}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="form-error">{errors.password.message}</p>}
              </div>
            </div>

            {/* Role-specific fields */}
            {selectedRole === 'donor' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div className="sm:col-span-2">
                  <label className="form-label">Business / Organization Name</label>
                  <input type="text" className="form-input" placeholder="e.g. The Grand Hotel" {...register('businessName')} />
                </div>
                <div className="sm:col-span-2">
                  <label className="form-label">Business Type</label>
                  <select className="form-input" {...register('businessType')}>
                    <option value="">Select type</option>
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

            {selectedRole === 'ngo' && (
              <div className="space-y-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="form-label">Organization Name *</label>
                  <input type="text" className="form-input" placeholder="e.g. Helping Hands Foundation" {...register('organizationName')} />
                </div>
                <div>
                  <label className="form-label">Registration Number</label>
                  <input type="text" className="form-input" placeholder="NGO / Trust registration no." {...register('registrationNumber')} />
                </div>
                <div>
                  <label className="form-label">About Your NGO</label>
                  <textarea rows={3} className="form-input" placeholder="Brief description of your work…" {...register('ngoDescription')} />
                </div>
              </div>
            )}

            {selectedRole === 'volunteer' && (
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="form-label">Vehicle Type</label>
                  <select className="form-input" {...register('vehicleType')}>
                    <option value="">Select</option>
                    <option value="bike">Bike</option>
                    <option value="car">Car</option>
                    <option value="van">Van</option>
                    <option value="walk">Walk</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Availability</label>
                  <input type="text" className="form-input" placeholder="e.g. Weekends" {...register('availability')} />
                </div>
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5 text-sm">
              {isSubmitting ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
