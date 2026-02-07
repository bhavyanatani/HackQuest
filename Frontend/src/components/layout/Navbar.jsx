import React, { useState, useEffect } from 'react';
import { Bell, Search, Settings, User, RotateCcw, Loader2, Play, Pause, FastForward } from 'lucide-react';
import { resetSimulation, startSimulation, pauseSimulation, resumeSimulation, getSimulationStatus } from '../../services/api';
import { toast } from 'sonner';

const Navbar = () => {
    const [isResetting, setIsResetting] = useState(false);
    const [simStatus, setSimStatus] = useState({ is_running: true, is_paused: false });
    const [isActionLoading, setIsActionLoading] = useState(false);

    const fetchStatus = async () => {
        try {
            const status = await getSimulationStatus();
            setSimStatus(status);
        } catch (error) {
            console.error('Failed to fetch simulation status', error);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleReset = async () => {
        if (!confirm('Are you sure you want to reset the simulation? This will clear all history.')) return;

        setIsResetting(true);
        try {
            await resetSimulation();
            toast.success('Simulation reset successfully');
            window.location.reload();
        } catch (error) {
            console.error('Reset failed', error);
        } finally {
            setIsResetting(false);
        }
    };

    const handleAction = async (actionFn, successMsg) => {
        setIsActionLoading(true);
        try {
            await actionFn();
            toast.success(successMsg);
            await fetchStatus();
        } catch (error) {
            console.error('Action failed', error);
        } finally {
            setIsActionLoading(false);
        }
    };

    return (
        <header className="h-16 border-b border-card-border bg-background/50 backdrop-blur-md sticky top-0 z-10 w-full pl-64">
            <div className="h-full px-8 flex items-center justify-between">
                <h2 className="text-xl font-bold text-foreground">Trade War Simulator</h2>

                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-muted/30 p-1 rounded-xl border border-card-border">
                        {!simStatus.is_running ? (
                            <button
                                onClick={() => handleAction(startSimulation, 'Simulation started')}
                                className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all text-xs font-bold"
                            >
                                <Play size={14} fill="currentColor" /> START
                            </button>
                        ) : (
                            <>
                                {simStatus.is_paused ? (
                                    <button
                                        onClick={() => handleAction(resumeSimulation, 'Simulation resumed')}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg transition-all text-xs font-bold"
                                    >
                                        <Play size={14} fill="currentColor" /> RESUME
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleAction(pauseSimulation, 'Simulation paused')}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-all text-xs font-bold"
                                    >
                                        <Pause size={14} fill="currentColor" /> PAUSE
                                    </button>
                                )}
                            </>
                        )}
                        <div className="h-4 w-[1px] bg-card-border mx-2" />
                        <button
                            onClick={handleReset}
                            disabled={isResetting}
                            className="flex items-center gap-2 px-3 py-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all text-xs font-bold"
                        >
                            {isResetting ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                            RESET
                        </button>
                    </div>

                    <div className="relative group ml-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-muted/50 border border-card-border rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 w-64 transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
                        </button>
                        <div className="h-8 w-[1px] bg-card-border mx-2" />
                        <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-muted transition-colors">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
                                AD
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
