import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getProductQueries, getCategories } from '../../api/dashboard';
import './style/dashboard.css';

const CHART_COLORS = ['#3d0b0b', '#5c1f1a', '#7a3328', '#96604f', '#ad7a64', '#c08b74', '#d8a68e', '#f0cbb8'];

const peso = (value) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(value) || 0);

const num = (value) => new Intl.NumberFormat('en-PH').format(Number(value) || 0);

const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

function KpiCard({ label, value, hint }) {
    return (
        <div className="kpi-card">
            <span className="kpi-label">{label}</span>
            <span className="kpi-value">{value}</span>
            {hint && <span className="kpi-hint">{hint}</span>}
        </div>
    );
}

function ChartCard({ title, subtitle, className = '', children }) {
    return (
        <section className={`chart-card ${className}`}>
            <div className="chart-head">
                <h3 className="chart-title">{title}</h3>
                {subtitle && <span className="chart-subtitle">{subtitle}</span>}
            </div>
            {children}
        </section>
    );
}

function VBarChart({ items }) {
    const max = Math.max(...items.map((i) => i.value), 1);
    return (
        <div className="vbar-chart">
            {items.map((item, i) => (
                <div className="vbar-col" key={item.label}>
                    <span className="vbar-value">{peso(item.value)}</span>
                    <div
                        className="vbar"
                        style={{
                            height: `${Math.max((item.value / max) * 100, 3)}%`,
                            backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                        }}
                        title={`${item.label}: ${peso(item.value)}`}
                    />
                    <span className="vbar-label" title={item.label}>{item.label}</span>
                </div>
            ))}
        </div>
    );
}

function DonutChart({ segments }) {
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return (
        <div className="donut-wrap">
            <svg viewBox="0 0 200 200" className="donut-svg" role="img">
                <circle cx="100" cy="100" r={radius} fill="none" stroke="#f0e4de" strokeWidth="30" />
                {segments.map((seg, i) => {
                    const fraction = total ? seg.value / total : 0;
                    const dash = fraction * circumference;
                    const el = (
                        <circle
                            key={seg.label}
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="none"
                            stroke={CHART_COLORS[i % CHART_COLORS.length]}
                            strokeWidth="30"
                            strokeDasharray={`${dash} ${circumference - dash}`}
                            strokeDashoffset={-offset}
                            transform="rotate(-90 100 100)"
                        />
                    );
                    offset += dash;
                    return el;
                })}
                <text x="100" y="94" textAnchor="middle" className="donut-total">
                    {num(total)}
                </text>
                <text x="100" y="114" textAnchor="middle" className="donut-total-label">
                    Products
                </text>
            </svg>
            <ul className="donut-legend">
                {segments.map((seg, i) => (
                    <li key={seg.label}>
                        <span
                            className="legend-swatch"
                            style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                        />
                        <span className="legend-name" title={seg.label}>{seg.label}</span>
                        <span className="legend-count">{num(seg.value)}</span>
                        <span className="legend-pct">
                            {total ? ((seg.value / total) * 100).toFixed(1) : 0}%
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function HBarChart({ items, format = peso }) {
    const max = Math.max(...items.map((i) => i.value), 1);
    return (
        <ul className="hbar-chart">
            {items.map((item, i) => (
                <li className="hbar-row" key={item.label}>
                    <span className="hbar-name" title={item.label}>{item.label}</span>
                    <div className="hbar-track">
                        <div
                            className="hbar"
                            style={{
                                width: `${Math.max((item.value / max) * 100, 2)}%`,
                                backgroundColor: CHART_COLORS[(i + 2) % CHART_COLORS.length],
                            }}
                        />
                    </div>
                    <span className="hbar-value">{format(item.value)}</span>
                </li>
            ))}
        </ul>
    );
}

function PriceCurve({ items }) {
    if (!items.length) return <div className="chart-empty">No data</div>;

    const w = 600;
    const h = 165;
    const pad = 8;
    const values = items.map((i) => i.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const stepX = (w - pad * 2) / Math.max(items.length - 1, 1);
    const points = items.map(
        (item, i) => `${pad + i * stepX},${h - pad - ((item.value - min) / range) * (h - pad * 2)}`
    );
    const line = points.join(' ');
    const area = `${pad},${h - pad} ${line} ${w - pad},${h - pad}`;

    return (
        <div className="curve-wrap">
            <svg viewBox={`0 0 ${w} ${h}`} className="curve-svg" preserveAspectRatio="none" role="img">
                <defs>
                    <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a05038" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#a05038" stopOpacity="0.02" />
                    </linearGradient>
                </defs>
                <polygon points={area} fill="url(#curveFill)" />
                <polyline points={line} fill="none" stroke="#5c1f1a" strokeWidth="2" />
            </svg>
            <div className="curve-scale">
                <span>Lowest {peso(min)}</span>
                <span>{num(items.length)} products</span>
                <span>Highest {peso(max)}</span>
            </div>
        </div>
    );
}

function ProductsTable({ products }) {
    const [search, setSearch] = useState('');
    const [sortDesc, setSortDesc] = useState(false);
    const scrollRef = useRef(null);
    const drag = useRef({ active: false, moved: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

    const rows = useMemo(() => {
        const term = search.trim().toLowerCase();
        const filtered = products.filter(
            (p) =>
                !term ||
                p.name.toLowerCase().includes(term) ||
                (p.category?.name || '').toLowerCase().includes(term)
        );
        return [...filtered].sort((a, b) =>
            sortDesc ? Number(b.price) - Number(a.price) : Number(a.price) - Number(b.price)
        );
    }, [products, search, sortDesc]);

    const onDragStart = (e) => {
        const el = scrollRef.current;
        drag.current = {
            active: true,
            moved: false,
            startX: e.pageX,
            startY: e.pageY,
            scrollLeft: el.scrollLeft,
            scrollTop: el.scrollTop,
        };
        el.classList.add('dragging');
    };

    const onDragMove = (e) => {
        if (!drag.current.active) return;
        const dx = e.pageX - drag.current.startX;
        const dy = e.pageY - drag.current.startY;
        if (Math.abs(dx) + Math.abs(dy) > 4) {
            drag.current.moved = true;
            e.preventDefault();
        }
        const el = scrollRef.current;
        el.scrollLeft = drag.current.scrollLeft - dx;
        el.scrollTop = drag.current.scrollTop - dy;
    };

    const onDragEnd = () => {
        drag.current.active = false;
        scrollRef.current?.classList.remove('dragging');
    };

    return (
        <>
            <div className="table-toolbar">
                <div className="table-search">
                    <input
                        type="text"
                        placeholder="Search product or category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <span className="table-hint">Drag to scroll</span>
                <span className="table-total">{num(rows.length)} products</span>
            </div>
            <div
                className="table-scroll"
                ref={scrollRef}
                onMouseDown={onDragStart}
                onMouseMove={onDragMove}
                onMouseUp={onDragEnd}
                onMouseLeave={onDragEnd}
            >
                <table className="products-table">
                    <thead>
                        <tr>
                            <th className="col-num">#</th>
                            <th>Product</th>
                            <th>Category</th>
                            <th
                                className="col-price sortable"
                                onClick={() => {
                                    if (!drag.current.moved) setSortDesc((v) => !v);
                                }}
                                title="Click to sort by price"
                            >
                                Price {sortDesc ? '↓' : '↑'}
                            </th>
                            <th className="col-date">Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="table-empty">
                                    No products found.
                                </td>
                            </tr>
                        ) : (
                            rows.map((p, idx) => (
                                <tr key={p.id}>
                                    <td className="col-num">{idx + 1}</td>
                                    <td className="col-name" title={p.name}>{p.name}</td>
                                    <td>
                                        <span className="category-pill">{p.category?.name || 'Uncategorized'}</span>
                                    </td>
                                    <td className="col-price">{peso(p.price)}</td>
                                    <td className="col-date">{p.created_at ? formatDate(p.created_at) : '—'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}

export default function Dashboard() {
    const [queries, setQueries] = useState(null);
    const [categoryCount, setCategoryCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatedAt, setUpdatedAt] = useState(null);

    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const [queryRes, categoryRes] = await Promise.all([
                getProductQueries(),
                getCategories(),
            ]);
            setQueries(queryRes.data.data || {});
            setCategoryCount((categoryRes.data.data || []).length);
            setUpdatedAt(new Date());
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'Cannot connect to the Laravel server. Make sure it is running on http://127.0.0.1:8000.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    if (loading && !queries) {
        return (
            <div className="dashboard">
                <div className="dashboard-status">
                    <div className="spinner" />
                    <span>Loading dashboard...</span>
                </div>
            </div>
        );
    }

    if (error && !queries) {
        return (
            <div className="dashboard">
                <div className="dashboard-status dashboard-error">
                    <p>{error}</p>
                    <button className="dashboard-retry" onClick={load}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const products = queries.products_with_category || [];
    const nameAndPrice = (queries.name_and_price || []).map((p) => ({
        label: p.name,
        value: Number(p.price) || 0,
    }));

    const toItems = (arr, key) =>
        [...(arr || [])]
            .map((r) => ({ label: r.name, value: Number(r[key]) || 0 }))
            .sort((a, b) => b.value - a.value);

    const categoryTotals = toItems(queries.total_price_per_category, 'total_price');
    const averagePrices = toItems(queries.average_price_sorted, 'avg_price');
    const lowestPrices = toItems(queries.lowest_price_per_category, 'min_price');
    const elecBooksAvg = toItems(queries.electronics_and_books, 'avg_price');
    const topExpensive = [...nameAndPrice].sort((a, b) => b.value - a.value).slice(0, 5);
    const topCheapest = [...nameAndPrice].sort((a, b) => a.value - b.value).slice(0, 5);
    const sortedPrices = [...nameAndPrice].sort((a, b) => a.value - b.value);
    const firstFive = (queries.first_five_products || []).map((p) => ({
        label: p.name,
        value: Number(p.price) || 0,
    }));

    const counts = {};
    products.forEach((p) => {
        const name = p.category?.name || 'Uncategorized';
        counts[name] = (counts[name] || 0) + 1;
    });
    const categoryShare = Object.entries(counts)
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value);

    const mostExpensive = topExpensive[0];
    const cheapest = topCheapest[0];
    const aboveThreshold = (queries.price_greater_than_or_equal || []).length;
    const thresholdCompare = [
        { label: 'Priced ≥ ₱3', value: aboveThreshold },
        { label: 'Priced < ₱3', value: Math.max(products.length - aboveThreshold, 0) },
    ];
    const electronicsCount = (queries.electronics || []).length;
    const electronicsCompare = [
        { label: 'Electronics', value: electronicsCount },
        { label: 'Other categories', value: Math.max(products.length - electronicsCount, 0) },
    ];

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="header-inner">
                <div>
                    <h1>Product Dashboard</h1>
                </div>
                <div className="header-actions">
                    {updatedAt && (
                        <span className="updated-at">
                            Last updated {updatedAt.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    )}
                    <button className="refresh-btn" onClick={load} disabled={loading}>
                        {loading ? 'Refreshing…' : 'Refresh'}
                    </button>
                </div>
                </div>
            </header>

            <div className="kpi-grid">
                <KpiCard label="Products" value={num(products.length)} />
                <KpiCard label="Total Price" value={peso(queries.total_price)} />
                <KpiCard label="Avg. Price" value={peso(queries.average_price)} />
                <KpiCard label="Categories" value={num(categoryCount)} />
                <KpiCard label="Highest Price" value={peso(queries.highest_price)} hint={mostExpensive?.label} />
                <KpiCard label="Lowest Price" value={peso(queries.lowest_price)} hint={cheapest?.label} />
            </div>

            <div className="dashboard-grid">
                <ChartCard title="Total Price per Category" subtitle="All categories" className="span-4">
                    <VBarChart items={categoryTotals} />
                </ChartCard>
                <ChartCard title="Category Share" subtitle="By product count" className="span-2">
                    <DonutChart segments={categoryShare} />
                </ChartCard>
                <ChartCard title="Avg Price per Category" className="span-2">
                    <HBarChart items={averagePrices} />
                </ChartCard>
                <ChartCard title="Top 5 Expensive Products" className="span-2">
                    <HBarChart items={topExpensive} />
                </ChartCard>
                <ChartCard title="Top 5 Cheapest Products" className="span-2">
                    <HBarChart items={topCheapest} />
                </ChartCard>
                <ChartCard title="Products Ordered by Price" subtitle="All products" className="span-4">
                    <PriceCurve items={sortedPrices} />
                </ChartCard>
                <ChartCard title="Lowest Price per Category" className="span-2">
                    <HBarChart items={lowestPrices} />
                </ChartCard>
                <ChartCard title="First 5 Products" className="span-2">
                    <HBarChart items={firstFive} />
                </ChartCard>
                <ChartCard title="Products Priced ≥ ₱3" subtitle="vs below" className="span-2">
                    <HBarChart items={thresholdCompare} format={num} />
                </ChartCard>
                <ChartCard title="Electronics Products" subtitle="vs other categories" className="span-2">
                    <HBarChart items={electronicsCompare} format={num} />
                </ChartCard>
                <ChartCard title="Avg — Electronics & Books" className="span-3">
                    {elecBooksAvg.length ? (
                        <HBarChart items={elecBooksAvg} />
                    ) : (
                        <div className="chart-empty">No Electronics or Books categories</div>
                    )}
                </ChartCard>
                <ChartCard title="Pricing Insights" className="span-3">
                    <ul className="insights-list">
                        <li>
                            <span className="insight-label">Most expensive</span>
                            <span className="insight-value" title={mostExpensive?.label}>
                                {mostExpensive ? `${mostExpensive.label} — ${peso(mostExpensive.value)}` : '—'}
                            </span>
                        </li>
                        <li>
                            <span className="insight-label">Cheapest</span>
                            <span className="insight-value" title={cheapest?.label}>
                                {cheapest ? `${cheapest.label} — ${peso(cheapest.value)}` : '—'}
                            </span>
                        </li>
                        <li>
                            <span className="insight-label">Price range</span>
                            <span className="insight-value">
                                {peso(queries.lowest_price)} – {peso(queries.highest_price)}
                            </span>
                        </li>
                    </ul>
                </ChartCard>
                <ChartCard title="All Products" subtitle={`${num(products.length)} items`} className="span-6">
                    <ProductsTable products={products} />
                </ChartCard>
            </div>
        </div>
    );
}
