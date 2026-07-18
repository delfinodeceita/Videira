import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id?: string;
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  warning?: boolean;
  warningText?: string;
  color?: 'emerald' | 'amber' | 'indigo' | 'red' | 'blue' | 'slate';
}

export default function MetricCard({
  id,
  title,
  value,
  icon: Icon,
  description,
  trend,
  warning = false,
  warningText,
  color = 'slate',
}: MetricCardProps) {
  const getColorClasses = () => {
    switch (color) {
      case 'emerald':
        return {
          bg: 'bg-emerald-50 text-emerald-600',
          border: 'hover:border-emerald-200',
        };
      case 'amber':
        return {
          bg: 'bg-amber-50 text-amber-600',
          border: 'hover:border-amber-200',
        };
      case 'indigo':
        return {
          bg: 'bg-indigo-50 text-indigo-600',
          border: 'hover:border-indigo-200',
        };
      case 'red':
        return {
          bg: 'bg-red-50 text-red-600',
          border: 'hover:border-red-200',
        };
      case 'blue':
        return {
          bg: 'bg-blue-50 text-blue-600',
          border: 'hover:border-blue-200',
        };
      default:
        return {
          bg: 'bg-slate-50 text-slate-600',
          border: 'hover:border-slate-200',
        };
    }
  };

  const classes = getColorClasses();

  return (
    <div
      id={id}
      className={`relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 transition-all duration-300 shadow-sm hover:shadow-md ${classes.border}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${classes.bg} shadow-inner`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-slate-500 font-medium truncate max-w-[180px]">
          {description}
        </p>

        {trend && (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
              trend.isPositive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {trend.value}
          </span>
        )}
      </div>

      {warning && warningText && (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-red-50/50 px-2.5 py-1 text-[10px] font-semibold text-red-700 border border-red-100/50">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
          <span>{warningText}</span>
        </div>
      )}
    </div>
  );
}
