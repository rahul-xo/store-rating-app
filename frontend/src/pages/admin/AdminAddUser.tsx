import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must be at most 16 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

const adminCreateUserSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  password: passwordSchema,
  address: z.string().max(400),
  role: z.enum(['ADMIN', 'NORMAL', 'STORE_OWNER']),
  storeName: z.string().optional(),
  storeEmail: z.string().email().optional().or(z.literal('')),
  storeAddress: z.string().optional()
}).superRefine((data, ctx) => {
  if (data.role === 'STORE_OWNER') {
    if (!data.storeName) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Required for STORE_OWNER", path: ["storeName"]});
    if (!data.storeEmail) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Required for STORE_OWNER", path: ["storeEmail"]});
    if (!data.storeAddress) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Required for STORE_OWNER", path: ["storeAddress"]});
  }
});

type AdminCreateUserForm = z.infer<typeof adminCreateUserSchema>;

const AdminAddUser = () => {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<AdminCreateUserForm>({
    resolver: zodResolver(adminCreateUserSchema),
    defaultValues: { role: 'NORMAL' }
  });
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();

  const selectedRole = watch('role');

  const onSubmit = async (data: AdminCreateUserForm) => {
    try {
      setServerError('');
      if (data.storeEmail === '') data.storeEmail = undefined;
      await api.post('/admin/users', data);
      navigate('/admin/users');
    } catch (error: any) {
      if (error.response?.data?.details) {
         setServerError(error.response.data.details[0].message);
      } else {
         setServerError(error.response?.data?.error || 'Failed to create user');
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New User</h2>
      
      {serverError && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <p className="text-sm text-red-700">{serverError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select
              {...register('role')}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="NORMAL">Normal User</option>
              <option value="ADMIN">Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input {...register('name')} type="text" className={`mt-1 block w-full px-3 py-2 border ${errors.name ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input {...register('email')} type="email" className={`mt-1 block w-full px-3 py-2 border ${errors.email ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input {...register('password')} type="password" className={`mt-1 block w-full px-3 py-2 border ${errors.password ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <textarea {...register('address')} className={`mt-1 block w-full px-3 py-2 border ${errors.address ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
            {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address.message}</p>}
          </div>
        </div>

        {selectedRole === 'STORE_OWNER' && (
          <div className="pt-6 border-t border-gray-200 mt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Store Details</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Store Name</label>
                <input {...register('storeName')} type="text" className={`mt-1 block w-full px-3 py-2 border ${errors.storeName ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
                {errors.storeName && <p className="mt-1 text-xs text-red-500">{errors.storeName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Store Email</label>
                <input {...register('storeEmail')} type="email" className={`mt-1 block w-full px-3 py-2 border ${errors.storeEmail ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
                {errors.storeEmail && <p className="mt-1 text-xs text-red-500">{errors.storeEmail.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Store Address</label>
                <textarea {...register('storeAddress')} className={`mt-1 block w-full px-3 py-2 border ${errors.storeAddress ? 'border-red-300' : 'border-gray-300'} rounded-md`} />
                {errors.storeAddress && <p className="mt-1 text-xs text-red-500">{errors.storeAddress.message}</p>}
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 flex justify-end space-x-3">
          <button type="button" onClick={() => navigate('/admin/users')} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
            {isSubmitting ? 'Saving...' : 'Save User'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddUser;
