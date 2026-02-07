import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { getRoundHistory } from '../services/api';
import { formatCurrency, formatTimestamp } from '../utils/helpers';
import { Eye, Info, History, BarChart3 } from 'lucide-react';

const RoundHistory = () => {
    const [rounds, setRounds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRound, setSelectedRound] = useState(null);

    const fetchHistory = async () => {
        try {
            const data = await getRoundHistory(50);
            setRounds(data.rounds || []);
        } catch (error) {
            console.error('Error fetching history', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold">Round History</h1>
                <p className="text-muted-foreground mt-1">Detailed log of simulation rounds and outcomes.</p>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <THead>
                            <TR>
                                <TH># Round</TH>
                                <TH>Shock</TH>
                                <TH>USA Welfare</TH>
                                <TH>China Welfare</TH>
                                <TH>Actions</TH>
                                <TH>Time</TH>
                                <TH className="text-right">Details</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {rounds.map((round) => (
                                <TR key={round.round}>
                                    <TD className="font-bold">RS-{String(round.round).padStart(3, '0')}</TD>
                                    <TD>
                                        {round.shock ? (
                                            <Badge variant="danger">{round.shock.type}</Badge>
                                        ) : (
                                            <Badge variant="default">None</Badge>
                                        )}
                                    </TD>
                                    <TD className="text-sky-400 font-medium">
                                        {formatCurrency(round.welfare_snapshot?.USA || 0)}
                                    </TD>
                                    <TD className="text-rose-400 font-medium">
                                        {formatCurrency(round.welfare_snapshot?.China || 0)}
                                    </TD>
                                    <TD>
                                        <Badge variant="info">{round.decisions?.length || 0} decisions</Badge>
                                    </TD>
                                    <TD className="text-muted-foreground tabular-nums">
                                        {formatTimestamp(round.timestamp)}
                                    </TD>
                                    <TD className="text-right">
                                        <button
                                            onClick={() => setSelectedRound(round)}
                                            className="p-2 hover:bg-primary/20 text-primary rounded-lg transition-colors"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </TD>
                                </TR>
                            ))}
                            {rounds.length === 0 && !loading && (
                                <TR>
                                    <TD colSpan={7} className="text-center py-12 text-muted-foreground">
                                        No rounds recorded yet.
                                    </TD>
                                </TR>
                            )}
                        </TBody>
                    </Table>
                </CardContent>
            </Card>

            <Modal
                isOpen={!!selectedRound}
                onClose={() => setSelectedRound(null)}
                title={`Round ${selectedRound?.round} Details`}
                className="max-w-4xl"
            >
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-muted/50 border border-card-border">
                            <p className="text-xs text-muted-foreground uppercase mb-1">USA Welfare</p>
                            <p className="text-xl font-bold">{formatCurrency(selectedRound?.welfare_snapshot?.USA || 0)}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-muted/50 border border-card-border">
                            <p className="text-xs text-muted-foreground uppercase mb-1">China Welfare</p>
                            <p className="text-xl font-bold">{formatCurrency(selectedRound?.welfare_snapshot?.China || 0)}</p>
                        </div>
                    </div>

                    <section>
                        <h4 className="text-sm font-bold text-muted-foreground uppercase mb-3 flex items-center gap-2">
                            <Info size={16} /> Shock Event
                        </h4>
                        <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10">
                            {selectedRound?.shock ? (
                                <div className="space-y-1">
                                    <p className="font-bold text-rose-400">{selectedRound.shock.type}</p>
                                    <p className="text-sm">{selectedRound.shock.description}</p>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground italic">No shock event in this round.</p>
                            )}
                        </div>
                    </section>

                    <section>
                        <h4 className="text-sm font-bold text-muted-foreground uppercase mb-3 flex items-center gap-2">
                            <History size={16} /> Decisions
                        </h4>
                        <div className="space-y-3">
                            {selectedRound?.decisions?.length > 0 ? (
                                selectedRound.decisions.map((decision, i) => (
                                    <div key={i} className="p-4 rounded-xl bg-muted/30 border border-card-border">
                                        <pre className="text-xs overflow-x-auto whitespace-pre-wrap">
                                            {JSON.stringify(decision, null, 2)}
                                        </pre>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground italic">No decisions made.</p>
                            )}
                        </div>
                    </section>

                    <section>
                        <h4 className="text-sm font-bold text-muted-foreground uppercase mb-3 flex items-center gap-2">
                            <BarChart3 size={16} /> Tariffs
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {Object.entries(selectedRound?.tariffs || {}).map(([key, value]) => (
                                <div key={key} className="p-3 rounded-lg bg-muted/20 border border-card-border flex justify-between items-center">
                                    <span className="text-xs font-medium">{key}</span>
                                    <span className="text-sm font-bold text-primary">{(value * 100).toFixed(1)}%</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </Modal>
        </div>
    );
};

export default RoundHistory;
