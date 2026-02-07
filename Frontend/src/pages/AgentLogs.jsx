import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getAgentLogs } from '../services/api';
import { formatTimestamp } from '../utils/helpers';
import { Bot, ChevronDown, ChevronUp, Clock, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AgentLogs = () => {
    const [logs, setLogs] = useState([]);
    const [expandedLog, setExpandedLog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await getAgentLogs(50);
                setLogs(data.logs || []);
            } catch (error) {
                console.error('Error fetching logs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold">Agent Logs</h1>
                <p className="text-muted-foreground mt-1">Thought processes and decisions from simulation agents.</p>
            </div>

            <div className="space-y-4">
                {logs.map((log, index) => (
                    <Card key={index} className="border-l-4 border-l-primary/50">
                        <CardContent className="p-0">
                            <div
                                className="p-4 flex items-center justify-between cursor-pointer hover:bg-muted/20 transition-colors"
                                onClick={() => setExpandedLog(expandedLog === index ? null : index)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                        <Bot size={20} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold">{log.agent_name}</h4>
                                            <Badge variant="primary">Round {log.round}</Badge>
                                        </div>
                                        <p className="text-sm text-foreground/80 mt-1 line-clamp-1">{log.action}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 text-muted-foreground">
                                    <div className="flex items-center gap-1.5 text-xs">
                                        <Clock size={14} />
                                        {formatTimestamp(log.timestamp)}
                                    </div>
                                    {expandedLog === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </div>
                            </div>

                            <AnimatePresence>
                                {expandedLog === index && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden bg-muted/30 border-t border-card-border"
                                    >
                                        <div className="p-6 space-y-4">
                                            <div>
                                                <h5 className="text-xs font-bold text-muted-foreground uppercase mb-2">Thought Process</h5>
                                                <p className="text-sm italic leading-relaxed text-foreground/90">
                                                    "{log.thought}"
                                                </p>
                                            </div>

                                            {log.data && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-muted-foreground uppercase mb-2 flex items-center gap-2">
                                                        <Terminal size={14} /> Action Data
                                                    </h5>
                                                    <pre className="mt-2 p-4 rounded-xl bg-background border border-card-border text-xs overflow-x-auto text-emerald-400 font-mono">
                                                        {JSON.stringify(log.data, null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                ))}

                {logs.length === 0 && !loading && (
                    <div className="text-center py-20 bg-card rounded-2xl border border-card-border border-dashed">
                        <Bot size={48} className="mx-auto text-muted-foreground mb-4 opacity-20" />
                        <p className="text-muted-foreground">No agent logs available yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgentLogs;
