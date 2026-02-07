import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
    TrendingUp,
    TrendingDown,
    Minus,
    Activity,
    Globe2,
    AlertTriangle,
    BarChart3,
    MessageSquare,
    Terminal,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { getSimulationState, getRoundHistory } from '../services/api';
import { wsService } from '../services/ws';
import { formatCurrency, parseTariffKey, cn } from '../utils/helpers';

const Dashboard = () => {
    const [state, setState] = useState(null);
    const [history, setHistory] = useState([]);
    const [marketUpdate, setMarketUpdate] = useState(null);
    const [gameAdvice, setGameAdvice] = useState(null);
    const [negotiation, setNegotiation] = useState(null);
    const [isLive, setIsLive] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showDebug, setShowDebug] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [stateData, historyData] = await Promise.all([
                    getSimulationState(),
                    getRoundHistory(20)
                ]);
                setState(stateData);
                setHistory(historyData.rounds || []);
            } catch (error) {
                console.error('Error fetching dashboard data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        // Subscribe to status
        const unsubscribeStatus = wsService.subscribeStatus((status) => {
            setIsLive(status === 'connected');
        });

        // Subscribe to messages
        const unsubscribe = wsService.subscribe((msg) => {
            if (msg.channel === 'round_started') {
                setState(msg.data.state);
                // Clear round-specific insights on start
                setMarketUpdate(null);
                setGameAdvice(null);
                setNegotiation(null);
            }
            if (msg.channel === 'round_completed') {
                const result = msg.data.result;
                setState(prev => ({
                    ...prev,
                    round: result.round,
                    tariffs: result.tariffs,
                    welfare_snapshot: result.welfare_snapshot,
                    shock: result.shock
                }));
                setHistory(prev => [result, ...prev].slice(0, 20));
            }
            if (msg.channel === 'market_updates') {
                setMarketUpdate(msg.data);
            }
            if (msg.channel === 'strategy_advice') {
                setGameAdvice(msg.data);
            }
            if (msg.channel === 'negotiation_offers') {
                setNegotiation(msg.data);
            }
        });

        // Polling fallback
        const interval = setInterval(() => {
            if (!isLive) fetchData();
        }, 3000);

        return () => {
            unsubscribeStatus();
            unsubscribe();
            clearInterval(interval);
        };
    }, [isLive]);

    if (loading && !state) {
        return (
            <div className="flex items-center justify-center h-full">
                <Activity className="animate-spin text-primary" size={48} />
            </div>
        );
    }

    const avgTariff = state?.tariffs
        ? (Object.values(state.tariffs).reduce((a, b) => a + b, 0) / Object.keys(state.tariffs).length * 100).toFixed(1)
        : 0;

    const chartData = [...history].reverse().map(r => ({
        round: `R${r.round}`,
        USA: r.welfare_snapshot?.USA || 0,
        China: r.welfare_snapshot?.China || 0
    }));

    const sectorTariffs = state?.tariffs
        ? Object.entries(state.tariffs).map(([key, value]) => {
            const { sector, importer } = parseTariffKey(key);
            return { name: `${importer}:${sector}`, value: value * 100 };
        })
        : [];

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            {/* Header section... existing code stays same */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">Real-time trade war dynamics simulation overview.</p>
                </div>
                <div className="flex items-center gap-3">
                    {isLive ? (
                        <Badge variant="success" className="animate-pulse flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            LIVE
                        </Badge>
                    ) : (
                        <Badge variant="warning">POLLING</Badge>
                    )}
                    <Badge variant="primary">SIMULATION ID: {state?.simulationId}</Badge>
                </div>
            </div>

            {/* Core Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground uppercase">Current Round</p>
                                <h4 className="text-3xl font-bold mt-2">{state?.round || 0}</h4>
                            </div>
                            <div className="p-3 bg-primary/10 text-primary rounded-xl">
                                <Activity size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground uppercase">USA Welfare</p>
                                <h4 className="text-3xl font-bold mt-2 font-mono">{formatCurrency(state?.welfare_snapshot?.USA || 0)}</h4>
                            </div>
                            <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
                                <Globe2 size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground uppercase">China Welfare</p>
                                <h4 className="text-3xl font-bold mt-2 font-mono">{formatCurrency(state?.welfare_snapshot?.China || 0)}</h4>
                            </div>
                            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl">
                                <Globe2 size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground uppercase">Avg Tariff</p>
                                <h4 className="text-3xl font-bold mt-2">{avgTariff}%</h4>
                            </div>
                            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
                                <BarChart3 size={24} />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Shock & Insights Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 5. Shocks */}
                <Card className={cn(
                    "border-l-4",
                    state?.shock ? "border-l-rose-500 bg-rose-500/5" : "border-l-emerald-500/30"
                )}>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                            <AlertTriangle size={16} className={state?.shock ? "text-rose-500" : "text-emerald-500"} />
                            ACTIVE SHOCK
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {state?.shock ? (
                            <div className="space-y-2">
                                <p className="font-bold text-rose-400 uppercase tracking-wider">{state.shock.type}</p>
                                <p className="text-sm leading-relaxed">{state.shock.description}</p>
                                <div className="mt-2 text-xs font-mono bg-rose-500/10 p-2 rounded border border-rose-500/20 text-rose-300">
                                    Impact: {JSON.stringify(state.shock.impact)}
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted-foreground italic text-sm">No active shocks detected.</p>
                        )}
                    </CardContent>
                </Card>

                {/* 6. Negotiation */}
                <Card className={cn(
                    "border-l-4",
                    negotiation?.should_negotiate ? "border-l-amber-500 bg-amber-500/5" : "border-l-muted"
                )}>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold flex items-center gap-2 text-amber-500">
                            <MessageSquare size={16} /> NEGOTIATION STATUS
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {negotiation ? (
                            <div className="space-y-3">
                                <Badge variant={negotiation.should_negotiate ? "warning" : "default"}>
                                    {negotiation.should_negotiate ? "NEGOTIATION RECOMMENDED" : "NO OFFERS"}
                                </Badge>
                                <p className="text-sm italic">"{negotiation.message}"</p>
                                {negotiation.proposal && (
                                    <div className="p-2 bg-background/50 border border-card-border rounded text-xs font-mono">
                                        Proposal: {JSON.stringify(negotiation.proposal)}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-muted-foreground italic text-sm">Waiting for round conclusion...</p>
                        )}
                    </CardContent>
                </Card>

                {/* 7. & 8. Market & Game Advice */}
                <Card className="border-l-4 border-l-primary flex flex-col">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                            <TrendingUp size={16} /> INTELLIGENCE & STRATEGY
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm flex-1">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Market Trend</p>
                                <Badge variant="primary" className="uppercase">{marketUpdate?.tariff_trend || 'N/A'}</Badge>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Risk Level</p>
                                <Badge variant={marketUpdate?.risk_level === 'high' ? 'danger' : 'success'} className="uppercase">
                                    {marketUpdate?.risk_level || 'stable'}
                                </Badge>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-card-border">
                            <p className="text-[10px] uppercase font-bold text-muted-foreground mb-2 flex items-center justify-between">
                                Escalation Score
                                <span className="text-primary">{gameAdvice?.escalation_score || 0}/100</span>
                            </p>
                            <div className="w-full bg-muted rounded-full h-1.5 mb-3">
                                <div
                                    className="bg-primary h-full rounded-full transition-all duration-1000"
                                    style={{ width: `${gameAdvice?.escalation_score || 0}%` }}
                                />
                            </div>
                            <p className="font-bold text-xs uppercase tracking-tight text-foreground/80">Strategy Advice:</p>
                            <p className="italic text-primary/90 mt-1">{gameAdvice?.recommended_strategy || 'Calibrating...'}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Welfare Trends (USA vs China)</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="round" />
                                <YAxis />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#16161a', border: '1px solid #2a2a30', borderRadius: '8px' }}
                                    itemStyle={{ fontWeight: 'bold' }}
                                />
                                <Line type="monotone" dataKey="USA" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} />
                                <Line type="monotone" dataKey="China" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Tariffs by Sector (%)</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sectorTariffs}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip contentStyle={{ backgroundColor: '#16161a', border: '1px solid #2a2a30' }} />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                    {sectorTariffs.map((entry, index) => (
                                        <Cell key={index} fill={entry.name.includes('USA') ? '#0ea5e9' : '#ef4444'} fillOpacity={0.8} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Step 3: RAW STATE JSON Debug Panel */}
            <Card className="border-primary/20 bg-black/40">
                <CardHeader
                    className="cursor-pointer hover:bg-white/5 transition-colors flex flex-row items-center justify-between"
                    onClick={() => setShowDebug(!showDebug)}
                >
                    <CardTitle className="text-xs font-mono font-bold flex items-center gap-2 text-primary uppercase">
                        <Terminal size={14} /> 📌 RAW STATE JSON (Debug Panel)
                    </CardTitle>
                    {showDebug ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </CardHeader>
                <AnimatePresence>
                    {showDebug && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                        >
                            <CardContent className="border-t border-primary/10">
                                <pre className="p-4 bg-muted/20 rounded-xl text-[10px] font-mono overflow-x-auto text-emerald-400 max-h-[500px] overflow-y-auto custom-scrollbar">
                                    {JSON.stringify({
                                        current_state: state,
                                        market: marketUpdate,
                                        game: gameAdvice,
                                        negotiation: negotiation
                                    }, null, 2)}
                                </pre>
                            </CardContent>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Card>
        </div>
    );
};

export default Dashboard;
