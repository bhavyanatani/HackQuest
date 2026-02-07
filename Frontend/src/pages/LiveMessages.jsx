import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { getMessages } from '../services/api';
import { wsService } from '../services/ws';
import { formatTimestamp } from '../utils/helpers';
import { MessageSquare, Search, Filter, Trash2, ArrowDownCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LiveMessages = () => {
    const [messages, setMessages] = useState([]);
    const [search, setSearch] = useState('');
    const [channelFilter, setChannelFilter] = useState('all');
    const scrollRef = useRef(null);

    useEffect(() => {
        const fetchInitialMessages = async () => {
            try {
                const data = await getMessages(50);
                setMessages(data.messages || []);
            } catch (error) {
                console.error('Error fetching messages', error);
            }
        };
        fetchInitialMessages();

        const unsubscribe = wsService.subscribe((msg) => {
            // Backend sends { channel, data }
            const payload = msg.data || msg;
            setMessages(prev => [{ ...payload, channel: msg.channel || payload.channel }, ...prev].slice(0, 100));
        });

        return () => unsubscribe();
    }, []);

    const channels = ['all', ...new Set(messages.map(m => m.channel || m.type))];

    const filteredMessages = messages.filter(m => {
        const channel = m.channel || m.type;
        const matchesChannel = channelFilter === 'all' || channel === channelFilter;
        const searchStr = JSON.stringify(m).toLowerCase();
        const matchesSearch = searchStr.includes(search.toLowerCase());
        return matchesChannel && matchesSearch;
    });

    const clearMessages = () => setMessages([]);

    return (
        <div className="h-[calc(100vh-12rem)] flex flex-col space-y-4 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Event Feed</h1>
                    <p className="text-muted-foreground mt-1">Real-time system events and websocket messages.</p>
                </div>

                <div className="flex gap-4">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search events..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-card border border-card-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary"
                        />
                    </div>
                    <select
                        value={channelFilter}
                        onChange={(e) => setChannelFilter(e.target.value)}
                        className="bg-card border border-card-border rounded-lg py-2 px-4 text-sm focus:outline-none focus:border-primary appearance-none cursor-pointer"
                    >
                        {channels.map(c => (
                            <option key={c} value={c}>{c === 'all' ? 'All Channels' : c}</option>
                        ))}
                    </select>
                    <button
                        onClick={clearMessages}
                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors border border-rose-500/20"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
            </div>

            <Card className="flex-1 overflow-hidden flex flex-col">
                <CardContent className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
                    <AnimatePresence initial={false}>
                        {filteredMessages.map((msg, i) => (
                            <motion.div
                                key={msg.id || i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="group relative"
                            >
                                <div className="flex gap-4">
                                    <div className="min-w-[80px] text-[10px] font-mono text-muted-foreground pt-1.5">
                                        {formatTimestamp(msg.timestamp || new Date())}
                                    </div>
                                    <div className="flex-1 p-4 rounded-xl bg-muted/20 border border-card-border hover:border-primary/30 transition-all">
                                        <div className="flex items-center justify-between mb-2">
                                            <Badge
                                                variant={msg.type === 'error' ? 'danger' : 'info'}
                                                className="text-[10px] uppercase tracking-tighter"
                                            >
                                                {msg.channel || msg.type || 'SYSTEM'}
                                            </Badge>
                                            <span className="text-[10px] text-muted-foreground group-hover:text-primary transition-colors">
                                                #{(messages.length - i).toString().padStart(4, '0')}
                                            </span>
                                        </div>
                                        <pre className="text-xs font-mono text-foreground/90 overflow-x-auto">
                                            {JSON.stringify(msg.payload || msg, null, 2)}
                                        </pre>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {filteredMessages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <MessageSquare size={48} className="text-muted-foreground opacity-20 mb-4" />
                            <p className="text-muted-foreground italic">Listening for events...</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <button
                onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                className="fixed bottom-8 right-8 p-3 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark transition-all scale-100 hover:scale-110 active:scale-90 z-30"
            >
                <ArrowDownCircle size={24} />
            </button>
        </div>
    );
};

export default LiveMessages;
