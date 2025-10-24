
import React from 'react';

interface ModuleCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  subtotal?: number;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ title, icon, children, subtotal }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden w-full">
      <div className="p-5 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="text-primary">{icon}</div>
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        </div>
      </div>
      <div className="p-5 space-y-4">
        {children}
      </div>
      {subtotal !== undefined && (
        <div className="p-4 bg-slate-100 text-right">
          <span className="font-semibold text-slate-600">Subtotal Módulo: </span>
          <span className="font-bold text-lg text-primary">{subtotal.toFixed(3)} m³</span>
        </div>
      )}
    </div>
  );
};

export default ModuleCard;
