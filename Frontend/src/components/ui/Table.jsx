import React from 'react';
import { cn } from '../../utils/helpers';

export const Table = ({ children, className, ...props }) => {
    return (
        <div className="w-full overflow-x-auto">
            <table className={cn("w-full text-left border-collapse", className)} {...props}>
                {children}
            </table>
        </div>
    );
};

export const THead = ({ children, className, ...props }) => {
    return (
        <thead className={cn("bg-muted/50", className)} {...props}>
            {children}
        </thead>
    );
};

export const TBody = ({ children, className, ...props }) => {
    return (
        <tbody className={cn("", className)} {...props}>
            {children}
        </tbody>
    );
};

export const TR = ({ children, className, ...props }) => {
    return (
        <tr
            className={cn(
                "border-b border-card-border hover:bg-muted/30 transition-colors",
                className
            )}
            {...props}
        >
            {children}
        </tr>
    );
};

export const TH = ({ children, className, ...props }) => {
    return (
        <th className={cn("px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider", className)} {...props}>
            {children}
        </th>
    );
};

export const TD = ({ children, className, ...props }) => {
    return (
        <td className={cn("px-6 py-4 text-sm text-foreground", className)} {...props}>
            {children}
        </td>
    );
};
