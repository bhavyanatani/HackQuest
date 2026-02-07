import React from 'react';
import { cn } from '../../utils/helpers';

export const Card = ({ children, className, ...props }) => {
    return (
        <div
            className={cn("glass-card overflow-hidden", className)}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader = ({ children, className, ...props }) => {
    return (
        <div className={cn("px-6 py-4 border-b border-card-border", className)} {...props}>
            {children}
        </div>
    );
};

export const CardTitle = ({ children, className, ...props }) => {
    return (
        <h3 className={cn("text-lg font-semibold text-foreground", className)} {...props}>
            {children}
        </h3>
    );
};

export const CardContent = ({ children, className, ...props }) => {
    return (
        <div className={cn("px-6 py-4", className)} {...props}>
            {children}
        </div>
    );
};
