
import React from 'react';

interface InputProps {
  label: string;
  unit: string;
  value: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  info?: string;
}

const Input: React.FC<InputProps> = ({ label, unit, value, onChange, placeholder, info }) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
        {info && (
          <span className="text-slate-400 ml-1" title={info}>
            (i)
          </span>
        )}
      </label>
      <div className="relative">
        <input
          type="number"
          value={value === 0 ? '' : value}
          onChange={onChange}
          placeholder={placeholder || '0'}
          className="w-full pl-3 pr-12 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary transition"
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span className="text-slate-500 sm:text-sm">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default Input;
