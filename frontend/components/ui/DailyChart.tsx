import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useState } from 'react';
import type { DailyDataPoint } from '@/lib/api';

interface DailyChartProps {
    data: DailyDataPoint[];
}

export function DailyChart({ data }: DailyChartProps) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-card border-[3px] border-border rounded-lg p-3 shadow-neo">
                    <p className="font-display font-bold mb-2 text-foreground">{label}</p>
                    <p className="text-neo-green font-bold">
                        Income: ${payload[0].value.toLocaleString()}
                    </p>
                    <p className="text-neo-red font-bold">
                        Expenses: ${payload[1].value.toLocaleString()}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <motion.div
            initial={{ opacity: 0, rotateX: 20 }}
            animate={{ opacity: 1, rotateX: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="bg-card border-[3px] border-border rounded-xl p-6 shadow-neo"
            style={{ perspective: 1500 }}
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-xl">Daily Overview</h3>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-neo-teal border-[2px] border-border rounded" />
                        <span className="text-sm font-medium text-foreground">Income</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-neo-red border-[2px] border-border rounded" />
                        <span className="text-sm font-medium text-foreground">Expenses</span>
                    </div>
                </div>
            </div>

            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid
                            strokeDasharray="5 5"
                            stroke="#000"
                            strokeOpacity={0.1}
                        />
                        <XAxis
                            dataKey="day"
                            axisLine={{ stroke: '#000', strokeWidth: 2 }}
                            tickLine={{ stroke: '#000', strokeWidth: 2 }}
                            tick={{ fill: '#000', fontWeight: 600 }}
                        />
                        <YAxis
                            axisLine={{ stroke: '#000', strokeWidth: 2 }}
                            tickLine={{ stroke: '#000', strokeWidth: 2 }}
                            tick={{ fill: '#000', fontWeight: 600 }}
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                        <Bar
                            dataKey="income"
                            fill="#4ecdc4"
                            stroke="#000"
                            strokeWidth={2}
                            radius={[4, 4, 0, 0]}
                            onMouseEnter={(_, index) => setHoveredIndex(index)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            {data.map((_, index) => (
                                <Cell
                                    key={`income-${index}`}
                                    fill={hoveredIndex === index ? '#3dbdb4' : '#4ecdc4'}
                                />
                            ))}
                        </Bar>
                        <Bar
                            dataKey="expenses"
                            fill="#ff6b6b"
                            stroke="#000"
                            strokeWidth={2}
                            radius={[4, 4, 0, 0]}
                        >
                            {data.map((_, index) => (
                                <Cell
                                    key={`expense-${index}`}
                                    fill={hoveredIndex === index ? '#e55a5a' : '#ff6b6b'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
}
