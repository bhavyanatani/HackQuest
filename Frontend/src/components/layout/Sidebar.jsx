import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    History,
    BarChart3,
    Terminal,
    MessageSquare,
    Globe
} from 'lucide-react';
import { cn } from '../../utils/helpers';

const Sidebar = () => {
    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: History, label: 'Round History', path: '/rounds' },
        { icon: BarChart3, label: 'Tariff Matrix', path: '/tariffs' },
        { icon: Terminal, label: 'Agent Logs', path: '/agents' },
        { icon: MessageSquare, label: 'Live Messages', path: '/messages' },
    ];

    return (
        <aside className="w-64 bg-card border-r border-card-border h-screen flex flex-col fixed left-0 top-0 z-20">
            <div className="p-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary-dark rounded-lg flex items-center justify-center">
                    <Globe className="text-white" size={20} />
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    TradeSim
                </span>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "nav-link",
                            isActive && "active"
                        )}
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 mt-auto">
                <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-sm font-medium">Simulator Online</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
