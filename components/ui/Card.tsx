'use client';

import { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    title?: string;
    subtitle?: string;
    icon?: ReactNode;
    action?: ReactNode;
    gradient?: boolean;
}

export default function Card({
    children,
    className = '',
    title,
    subtitle,
    icon,
    action,
    gradient = false,
}: CardProps) {
    return (
        <div
            className={`
        rounded-2xl border border-slate-200/60 bg-white
        shadow-sm hover:shadow-md transition-all duration-300
        ${gradient ? 'bg-gradient-to-br from-white to-slate-50' : ''}
        ${className}
      `}
        >
            {(title || action) && (
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {icon && (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                                {icon}
                            </div>
                        )}
                        <div>
                            {title && (
                                <h3 className="font-semibold text-slate-800">{title}</h3>
                            )}
                            {subtitle && (
                                <p className="text-sm text-slate-500">{subtitle}</p>
                            )}
                        </div>
                    </div>
                    {action && <div>{action}</div>}
                </div>
            )}
            <div className="p-6">{children}</div>
        </div>
    );
}

// Stat Card variant for dashboard
interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color?: 'blue' | 'green' | 'orange' | 'purple' | 'red';
}

export function StatCard({ title, value, icon, trend, color = 'blue' }: StatCardProps) {
    const colors = {
        blue: 'from-blue-500 to-blue-600 shadow-blue-500/30',
        green: 'from-emerald-500 to-emerald-600 shadow-emerald-500/30',
        orange: 'from-orange-500 to-orange-600 shadow-orange-500/30',
        purple: 'from-purple-500 to-purple-600 shadow-purple-500/30',
        red: 'from-red-500 to-red-600 shadow-red-500/30',
    };

    return (
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <p className="mt-2 text-3xl font-bold text-slate-800">{value}</p>
                    {trend && (
                        <p className={`mt-1 text-sm flex items-center gap-1 ${trend.isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                            {trend.isPositive ? (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            )}
                            {trend.value}%
                        </p>
                    )}
                </div>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white shadow-lg`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
