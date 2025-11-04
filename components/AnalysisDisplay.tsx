
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BUDGET } from '../constants';
import { AnalysisResult, BudgetCategory, SpendingByCategory, ReceiptItem } from '../types';

const processDataForChart = (analysis: AnalysisResult | null): SpendingByCategory[] => {
    const spendingMap: Map<BudgetCategory, number> = new Map();
    
    if (analysis) {
        analysis.items.forEach(item => {
            const currentSpent = spendingMap.get(item.category) || 0;
            spendingMap.set(item.category, currentSpent + item.price);
        });
    }

    return BUDGET.map(budgetItem => ({
        category: budgetItem.category,
        spent: spendingMap.get(budgetItem.category) || 0,
        limit: budgetItem.limit,
    }));
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const spent = payload[0].value;
        const limit = payload[1].value;
        const overUnder = spent - limit;
        const status = overUnder > 0 ? "Over" : "Under";

        return (
            <div className="p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg">
                <p className="font-bold text-slate-800 dark:text-slate-200">{label}</p>
                <p className="text-sm text-cyan-500">Spent: ${spent.toFixed(2)}</p>
                <p className="text-sm text-slate-400">Budget: ${limit.toFixed(2)}</p>
                <p className={`text-sm font-semibold ${overUnder > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    ${Math.abs(overUnder).toFixed(2)} {status}
                </p>
            </div>
        );
    }
    return null;
};

const ItemTable: React.FC<{ items: ReceiptItem[] }> = ({ items }) => (
    <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                    <table className="min-w-full divide-y divide-slate-300 dark:divide-slate-700">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-slate-900 dark:text-slate-100 sm:pl-6">Item</th>
                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900 dark:text-slate-100">Category</th>
                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-slate-900 dark:text-slate-100">Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-900">
                            {items.map((item, idx) => (
                                <tr key={`${item.name}-${idx}`}>
                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-slate-900 dark:text-slate-100 sm:pl-6">{item.name}</td>
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500 dark:text-slate-400">{item.category}</td>
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-500 dark:text-slate-400">${item.price.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
);


export const AnalysisDisplay: React.FC<{ analysis: AnalysisResult | null }> = ({ analysis }) => {
    const chartData = processDataForChart(analysis);
    const totalBudget = BUDGET.reduce((sum, item) => sum + item.limit, 0);

    if (!analysis) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-white dark:bg-slate-800/50 rounded-lg">
                 <svg xmlns="http://www.w3.org/2000/svg" className="w-20 h-20 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-slate-800 dark:text-slate-200">Awaiting Analysis</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Upload your receipt images to get started. Your spending analysis will appear here.
                </p>
            </div>
        );
    }
    
    return (
        <div className="p-6 bg-white dark:bg-slate-800/50 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Spending Analysis</h2>
            
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
                <div className="p-4 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                    <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Spent</h3>
                    <p className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">${analysis.totalSpent.toFixed(2)}</p>
                </div>
                <div className="p-4 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                    <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Budget</h3>
                    <p className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">${totalBudget.toFixed(2)}</p>
                </div>
            </div>

            <div className="mt-8">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Budget vs. Spending</h3>
                <div className="w-full h-80 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} className="stroke-slate-300 dark:stroke-slate-700"/>
                            <XAxis dataKey="category" tick={{ fill: 'currentColor' }} className="text-xs text-slate-600 dark:text-slate-400"/>
                            <YAxis tick={{ fill: 'currentColor' }} className="text-xs text-slate-600 dark:text-slate-400"/>
                            <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(100, 116, 139, 0.1)'}}/>
                            <Legend wrapperStyle={{fontSize: '0.875rem'}}/>
                            <Bar dataKey="spent" fill="#06b6d4" name="Spent" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="limit" fill="#94a3b8" name="Budget" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <ItemTable items={analysis.items} />
        </div>
    );
};
