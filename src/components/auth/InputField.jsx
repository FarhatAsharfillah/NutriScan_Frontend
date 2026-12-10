import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const InputField = ({ icon: Icon, label, type = 'text', id, value, onChange, placeholder, required, children }) => {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Icon size={18} className="text-emerald-500" />
        </div>
        {children ? (
          children
        ) : (
          <input
            id={id}
            type={isPassword ? (showPass ? 'text' : 'password') : type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all placeholder-gray-400"
          />
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-emerald-500 transition-colors"
          >
            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
};

export default InputField;
