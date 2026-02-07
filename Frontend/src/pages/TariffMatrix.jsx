import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Table, THead, TBody, TR, TH, TD } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { getSimulationState } from '../services/api';
import { parseTariffKey, cn } from '../utils/helpers';
import { Filter, Search } from 'lucide-react';

const TariffMatrix = () => {
    const [tariffs, setTariffs] = useState({});
    const [sectorFilter, setSectorFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchTariffs = async () => {
            try {
                const data = await getSimulationState();
                setTariffs(data.tariffs || {});
            } catch (error) {
                console.error('Error fetching tariffs', error);
            }
        };
        fetchTariffs();
    }, []);

    const parsedTariffs = Object.entries(tariffs).map(([key, value]) => ({
        key,
        value,
        ...parseTariffKey(key)
    }));

    const sectors = ['all', ...new Set(parsedTariffs.map(t => t.sector))];

    const filteredTariffs = parsedTariffs.filter(t => {
        const matchesSector = sectorFilter === 'all' || t.sector === sectorFilter;
        const matchesSearch = t.importer.toLowerCase().includes(search.toLowerCase()) ||
            t.exporter.toLowerCase().includes(search.toLowerCase());
        return matchesSector && matchesSearch;
    });

    return (
        <div className="space-y-6 animate-in zoom-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Tariff Matrix</h1>
                    <p className="text-muted-foreground mt-1">Cross-sector trade barriers monitoring.</p>
                </div>

                <div className="flex gap-4">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Filter country..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-card border border-card-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary"
                        />
                    </div>
                    <div className="relative">
                        <Filter size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <select
                            value={sectorFilter}
                            onChange={(e) => setSectorFilter(e.target.value)}
                            className="bg-card border border-card-border rounded-lg py-2 pl-10 pr-8 text-sm focus:outline-none focus:border-primary appearance-none cursor-pointer"
                        >
                            {sectors.map(s => (
                                <option key={s} value={s}>{s === 'all' ? 'All Sectors' : s.charAt(0)}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <THead>
                            <TR>
                                <TH>Importer</TH>
                                <TH>Exporter</TH>
                                <TH>Sector</TH>
                                <TH>Tariff Rate</TH>
                                <TH>Status</TH>
                            </TR>
                        </THead>
                        <TBody>
                            {filteredTariffs.map((t) => (
                                <TR key={t.key}>
                                    <TD>
                                        <div className="flex items-center gap-2">
                                            <div className={cn(
                                                "w-2 h-2 rounded-full",
                                                t.importer === 'USA' ? 'bg-blue-500' : 'bg-red-500'
                                            )} />
                                            <span className="font-bold">{t.importer}</span>
                                        </div>
                                    </TD>
                                    <TD className="font-semibold">{t.exporter}</TD>
                                    <TD>
                                        <Badge variant="primary" className="bg-primary/10 text-primary border-none">
                                            {t.sector}
                                        </Badge>
                                    </TD>
                                    <TD>
                                        <span className={cn(
                                            "text-lg font-mono font-bold",
                                            t.value > 0.2 ? 'text-rose-500' : t.value > 0.1 ? 'text-amber-500' : 'text-emerald-500'
                                        )}>
                                            {(t.value * 100).toFixed(1)}%
                                        </span>
                                    </TD>
                                    <TD>
                                        <div className="w-full bg-muted/50 rounded-full h-1.5 max-w-[100px]">
                                            <div
                                                className={cn(
                                                    "h-full rounded-full",
                                                    t.value > 0.2 ? 'bg-rose-500' : t.value > 0.1 ? 'bg-amber-500' : 'bg-emerald-500'
                                                )}
                                                style={{ width: `${Math.min(t.value * 100, 100)}%` }}
                                            />
                                        </div>
                                    </TD>
                                </TR>
                            ))}
                        </TBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default TariffMatrix;
