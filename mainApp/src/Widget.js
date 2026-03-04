import '../../setNonce';
import React, { useEffect, useRef } from 'react';
import _ from 'lodash';
import { Chart } from 'chart.js/auto';
import('./Widget.css');

export default function Widget() {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    // Example lodash usage - process module federation data
    const modules = [
        { name: 'headerApp', port: 5001, priority: 'high', size: 245 },
        { name: 'mainApp', port: 5003, priority: 'high', size: 312 },
        { name: 'footerApp', port: 5002, priority: 'low', size: 189 },
    ];

    const highPriorityModules = _.filter(modules, { priority: 'high' });
    const lowPriorityModules = _.filter(modules, { priority: 'low' });
    const totalSize = _.sumBy(modules, 'size');
    const averageSize = _.meanBy(modules, 'size');
    const sortedBySize = _.orderBy(modules, ['size'], ['desc']);
    const moduleNames = _.map(modules, 'name');

    // --- CSP / CSSOM demo helpers ---
    const appendInlineStyledDiv = () => {
        // This simulates third-party HTML with inline styles coming in as a string
        const target = document.getElementById('csp-demo-container');
        if (!target) return;

        const wrapper = document.createElement('div');
        wrapper.innerHTML = `
      <div
        style="background-color: #d32f2f; color: white; padding: 8px 12px; margin-top: 8px; border-radius: 4px;"
      >
        Inline-styled div appended via innerHTML (likely CSP violation)
      </div>
    `;

        const child = wrapper.firstElementChild;
        if (child) {
            target.appendChild(child);
        }
    };

    const appendCssomStyledDiv = () => {
        // This uses the CSSOM API (element.style.*), which current browsers allow under CSP
        const target = document.getElementById('csp-demo-container');
        if (!target) return;

        const div = document.createElement('div');
        div.textContent = 'CSSOM-styled div appended via element.style (no CSP error)';

        // Styles applied programmatically via CSSOM
        div.style.backgroundColor = '#388e3c';
        div.style.color = 'white';
        div.style.padding = '8px 12px';
        div.style.marginTop = '8px';
        div.style.borderRadius = '4px';

        target.appendChild(div);
    };

    useEffect(() => {
        // Example chart.js usage - bar chart showing module sizes
        if (chartRef.current) {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: _.map(modules, 'name'),
                    datasets: [
                        {
                            label: 'Module Size (KB)',
                            data: _.map(modules, 'size'),
                            backgroundColor: [
                                'rgba(54, 162, 235, 0.8)',
                                'rgba(75, 192, 192, 0.8)',
                                'rgba(255, 206, 86, 0.8)',
                            ],
                            borderColor: ['rgba(54, 162, 235, 1)', 'rgba(75, 192, 192, 1)', 'rgba(255, 206, 86, 1)'],
                            borderWidth: 2,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Federated Module Sizes',
                        },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Size (KB)',
                            },
                        },
                    },
                },
            });
        }

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, []);

    return (
        <main className="main-widget" data-e2e="MAIN_APP__WIDGET">
            <h1>Main Content Component (High Priority)</h1>
            <p>This is the main content area loaded from mainApp.</p>

            {/* Lodash example */}
            <div className="lodash-section">
                <h3>📦 Lodash Data Processing Example</h3>
                <div className="modules-grid">
                    <div className="module-card">
                        <strong>High Priority Modules:</strong>
                        <ul>
                            {_.map(highPriorityModules, m => (
                                <li key={m.name}>
                                    {m.name} - {m.size}KB
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="module-card">
                        <strong>Low Priority Modules:</strong>
                        <ul>
                            {_.map(lowPriorityModules, m => (
                                <li key={m.name}>
                                    {m.name} - {m.size}KB
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="stats-card">
                    <strong>Statistics:</strong>
                    <ul>
                        <li>Total Size: {totalSize}KB</li>
                        <li>Average Size: {_.round(averageSize, 2)}KB</li>
                        <li>
                            Largest: {_.first(sortedBySize)?.name} ({_.first(sortedBySize)?.size}KB)
                        </li>
                        <li>All Modules: {_.join(moduleNames, ', ')}</li>
                    </ul>
                </div>
            </div>

            {/* Chart.js example */}
            <div className="chart-section">
                <h3>📊 Chart.js Visualization Example</h3>
                <div className="chart-container">
                    <canvas ref={chartRef}></canvas>
                </div>
            </div>

            {/* CSP / CSSOM demo */}
            <div className="csp-demo-section">
                <h3>CSP vs Inline Styles Demo</h3>
                <p>
                    Use the buttons below to compare how Content Security Policy reacts to inline styles inserted via
                    HTML vs styles applied through the CSSOM API.
                </p>
                <div className="csp-demo-buttons">
                    <button type="button" onClick={appendInlineStyledDiv}>
                        Append inline-styled div (string + innerHTML)
                    </button>
                    <button type="button" onClick={appendCssomStyledDiv}>
                        Append CSSOM-styled div (element.style)
                    </button>
                </div>
                <div id="csp-demo-container" className="csp-demo-container" data-e2e="MAIN_APP__CSP_DEMO_CONTAINER" />
            </div>

            <div className="info-section">
                <h2>About Module Federation</h2>
                <p>This host application demonstrates Module Federation by loading:</p>
                <ul>
                    <li>
                        <strong>Header</strong> - headerApp (port 5001) - High Priority
                    </li>
                    <li>
                        <strong>Main</strong> - mainApp (port 5003) - High Priority
                    </li>
                    <li>
                        <strong>Footer</strong> - footerApp (port 5002) - Low Priority
                    </li>
                </ul>
                <p>
                    Webpack Module Federation allows multiple separate builds to form a single application. These
                    separate builds act like containers and can expose and consume code between builds, creating a
                    single, unified application.
                </p>
            </div>
        </main>
    );
}
