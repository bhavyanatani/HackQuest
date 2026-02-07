import React from 'react';
import { cn } from '../../utils/helpers';

export const Badge = ({ children, variant = 'default', className, ...props }) => {
    const variants = {
        default: 'bg-muted text-muted-foreground',
        primary: 'bg-primary/20 text-primary border border-primary/30',
        success: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
        danger: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
        warning: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
        info: 'bg-sky-500/20 text-sky-400 border border-sky-500/30',
    };

    return (
        <span
            className={cn(
                "px-2.5 py-0.5 rounded-full text-xs font-medium",
                variants[variant],
                className
            )}
            {...props}
        >
            {children}
        </span>
    );
};
