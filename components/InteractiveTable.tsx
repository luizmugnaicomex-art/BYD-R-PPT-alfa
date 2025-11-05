import React, { useState, useMemo } from 'react';
import type { TableHeader, TableRow } from '../types';
import { SortIcon, SortUpIcon, SortDownIcon, ChevronDownIcon } from './Icons';

interface InteractiveTableProps {
    headers: TableHeader[];
    data: TableRow[];
    initialSortKey?: string;
    collapsible?: boolean;
    title?: string;
    t?: (key: string) => string;
}

const InteractiveTable: React.FC<InteractiveTableProps> = ({ headers, data, initialSortKey, collapsible = false, title, t }) => {
    const [filter, setFilter] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
        initialSortKey ? { key: initialSortKey, direction: 'asc' } : null
    );
    const [isCollapsibleTableExpanded, setIsCollapsibleTableExpanded] = useState(false);
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

    const hasHierarchy = useMemo(() => data.some(r => r.isParent), [data]);

    const toggleRow = (rowId: string) => {
        setExpandedRows(prev => {
            const newSet = new Set(prev);
            if (newSet.has(rowId)) {
                newSet.delete(rowId);
            } else {
                newSet.add(rowId);
            }
            return newSet;
        });
    };

    const stripHtml = (html: string) => {
        if (typeof DOMParser === 'undefined') {
            return html.replace(/<[^>]*>?/gm, '');
        }
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    };

    const sortedAndFilteredData = useMemo(() => {
        let processedData = [...data];

        // 1. Filter by text input
        if (filter) {
            const lowercasedFilter = filter.toLowerCase();
            if (hasHierarchy) {
                const parentIdsOfMatchingChildren = new Set<string>();
                processedData.forEach(row => {
                    if (row.parentId) {
                        const rowMatches = Object.values(row).some(value =>
                            stripHtml(String(value)).toLowerCase().includes(lowercasedFilter)
                        );
                        if (rowMatches) {
                            parentIdsOfMatchingChildren.add(row.parentId);
                        }
                    }
                });
                processedData = processedData.filter(row => {
                    if (row.id && parentIdsOfMatchingChildren.has(row.id)) return true;
                    return Object.values(row).some(value =>
                        stripHtml(String(value)).toLowerCase().includes(lowercasedFilter)
                    );
                });
            } else {
                processedData = processedData.filter(row => {
                    return Object.values(row).some(value => 
                        stripHtml(String(value)).toLowerCase().includes(lowercasedFilter)
                    );
                });
            }
        }

        // 2. Sort data
        if (sortConfig !== null) {
            const sortFn = (a: TableRow, b: TableRow) => {
                const aValue = stripHtml(String(a[sortConfig.key]));
                const bValue = stripHtml(String(b[sortConfig.key]));
                const aNum = parseFloat(aValue.replace(/\./g, '').replace(/,/, '.'));
                const bNum = parseFloat(bValue.replace(/\./g, '').replace(/,/, '.'));

                if (!isNaN(aNum) && !isNaN(bNum)) {
                     if (aNum < bNum) return sortConfig.direction === 'asc' ? -1 : 1;
                     if (aNum > bNum) return sortConfig.direction === 'asc' ? 1 : -1;
                     return 0;
                }
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            };

            if (hasHierarchy) {
                const parents = processedData.filter(row => row.isParent);
                const childrenByParentId = processedData.reduce<Record<string, TableRow[]>>((acc, row) => {
                    if (row.parentId) {
                        if (!acc[row.parentId]) acc[row.parentId] = [];
                        acc[row.parentId].push(row);
                    }
                    return acc;
                }, {});
                
                parents.sort(sortFn);

                const sortedHierarchicalData: TableRow[] = [];
                parents.forEach(parent => {
                    sortedHierarchicalData.push(parent);
                    if (parent.id && childrenByParentId[parent.id]) {
                        sortedHierarchicalData.push(...childrenByParentId[parent.id]);
                    }
                });
                const nonHierarchicalRows = processedData.filter(row => !row.isParent && !row.parentId);
                processedData = [...sortedHierarchicalData, ...nonHierarchicalRows];
            } else {
                processedData.sort(sortFn);
            }
        }

        // 3. Filter for expansion state if hierarchical
        if (hasHierarchy) {
            return processedData.filter(row => {
                if (!row.parentId) return true;
                return expandedRows.has(row.parentId);
            });
        }
        
        return processedData;
    }, [data, filter, sortConfig, expandedRows, hasHierarchy]);

    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <SortIcon className="w-4 h-4 ml-2 text-slate-400" />;
        }
        if (sortConfig.direction === 'asc') {
            return <SortUpIcon className="w-4 h-4 ml-2 text-[var(--byd-medium-blue)]" />;
        }
        return <SortDownIcon className="w-4 h-4 ml-2 text-[var(--byd-medium-blue)]" />;
    };

    const tableUI = (
        <div className="space-y-4">
            <input
                type="text"
                placeholder="Filter table..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Filter table data"
                className="w-full max-w-xs px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white/80 dark:bg-slate-700/80 focus:outline-none focus:ring-2 focus:ring-[var(--byd-medium-blue)]"
            />
            <div className="overflow-x-auto rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        <tr>
                            {headers.map(header => (
                                <th key={header.key} className="p-4 font-bold border-b-2 border-slate-200 dark:border-slate-700">
                                    {header.sortable ? (
                                        <button 
                                            className="flex items-center"
                                            onClick={() => handleSort(header.key)}
                                            aria-label={`Sort by ${header.label}`}
                                        >
                                            {header.label}
                                            {getSortIcon(header.key)}
                                        </button>
                                    ) : (
                                        header.label
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {sortedAndFilteredData.map((row, rowIndex) => {
                            const isParent = !!row.isParent;
                            const isChild = !!row.parentId;
                            const isRowExpanded = !!(row.id && expandedRows.has(row.id));

                            return (
                                <tr key={row.id || rowIndex} className="even:bg-slate-50/50 dark:even:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors duration-150">
                                    {headers.map((header, cellIndex) => {
                                        const isFirstCell = cellIndex === 0;
                                        return (
                                            <td key={`${header.key}-${row.id || rowIndex}`} className={`p-4 ${isChild && isFirstCell ? 'pl-10' : ''}`}>
                                                {isFirstCell && isParent ? (
                                                    <button 
                                                        className="flex items-center w-full text-left"
                                                        onClick={() => row.id && toggleRow(row.id)}
                                                        aria-expanded={isRowExpanded}
                                                    >
                                                        <ChevronDownIcon className={`w-4 h-4 mr-2 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${isRowExpanded ? 'rotate-180' : ''}`} />
                                                        <span dangerouslySetInnerHTML={{ __html: row[header.key] || '' }} />
                                                    </button>
                                                ) : (
                                                    <span dangerouslySetInnerHTML={{ __html: row[header.key] || '' }} />
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    if (!collapsible) {
        return tableUI;
    }

    return (
        <div className="bg-white/50 dark:bg-slate-800/30 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
            <button
                onClick={() => setIsCollapsibleTableExpanded(!isCollapsibleTableExpanded)}
                className="flex items-center justify-between w-full text-left p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[var(--byd-medium-blue)] transition-colors duration-200 rounded-t-lg"
                aria-expanded={isCollapsibleTableExpanded}
                aria-controls="collapsible-table-content"
            >
                {title && <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>}
                <span className="flex items-center">
                    {t && <span className="text-sm font-semibold text-[var(--byd-medium-blue)] dark:text-[var(--byd-light-blue)] mr-2 hidden sm:inline">
                        {isCollapsibleTableExpanded ? t('table_hide_details') : t('table_show_details')}
                    </span>}
                    <ChevronDownIcon className={`w-5 h-5 text-slate-600 dark:text-slate-400 transition-transform duration-300 ${isCollapsibleTableExpanded ? 'rotate-180' : ''}`} />
                </span>
            </button>
            <div 
                className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${isCollapsibleTableExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
                <div className="overflow-hidden">
                    <div 
                        id="collapsible-table-content"
                        className="p-4 border-t border-slate-200 dark:border-slate-700"
                    >
                        {tableUI}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InteractiveTable;