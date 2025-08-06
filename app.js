// Network Traffic Analysis Dashboard JavaScript

class NetworkTrafficDashboard {
    constructor() {
        this.isMonitoring = false;
        this.startTime = null;
        this.packets = [];
        this.charts = {};
        this.autoRefreshInterval = null;
        this.packetGenerationInterval = null;
        
        // Sample data from the provided JSON
        this.sampleIPs = {
            internal: ["192.168.1.105", "192.168.1.108", "10.0.0.15", "172.16.0.100", "192.168.1.110", "10.0.0.20", "172.16.0.200", "192.168.1.150", "10.0.0.50", "172.16.0.75"],
            external: ["8.8.8.8", "1.1.1.1", "172.217.164.110", "13.107.42.14", "151.101.193.140", "104.16.249.249", "185.199.108.153", "140.82.112.4"]
        };
        
        this.protocolDistribution = { TCP: 70, UDP: 25, ICMP: 5 };
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }
    
    init() {
        console.log('Initializing Network Traffic Dashboard...');
        this.setupEventListeners();
        this.setupTabs();
        this.initializeCharts();
        this.updateMetrics();
        console.log('Dashboard initialized successfully');
    }
    
    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const refreshBtn = document.getElementById('refreshBtn');
        const clearBtn = document.getElementById('clearBtn');
        const autoRefresh = document.getElementById('autoRefresh');
        
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log('Start button clicked');
                this.startMonitoring();
            });
        }
        
        if (stopBtn) {
            stopBtn.addEventListener('click', () => {
                console.log('Stop button clicked');
                this.stopMonitoring();
            });
        }
        
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                console.log('Refresh button clicked');
                this.refreshData();
            });
        }
        
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                console.log('Clear button clicked');
                this.clearData();
            });
        }
        
        if (autoRefresh) {
            autoRefresh.addEventListener('change', (e) => {
                console.log('Auto-refresh toggled:', e.target.checked);
                this.toggleAutoRefresh(e.target.checked);
            });
        }
        
        console.log('Event listeners set up successfully');
    }
    
    setupTabs() {
        console.log('Setting up tabs...');
        
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabPanes = document.querySelectorAll('.tab-pane');
        
        console.log('Found', tabBtns.length, 'tab buttons and', tabPanes.length, 'tab panes');
        
        tabBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;
                console.log('Tab clicked:', tabId);
                
                // Remove active class from all buttons and panes
                tabBtns.forEach(b => b.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));
                
                // Add active class to clicked button and corresponding pane
                btn.classList.add('active');
                const targetPane = document.getElementById(tabId);
                if (targetPane) {
                    targetPane.classList.add('active');
                    console.log('Switched to tab:', tabId);
                }
                
                // Refresh charts when switching tabs
                setTimeout(() => this.refreshCharts(), 100);
            });
        });
        
        console.log('Tabs set up successfully');
    }
    
    initializeCharts() {
        console.log('Initializing charts...');
        
        try {
            // Protocol Distribution Chart
            const protocolCanvas = document.getElementById('protocolChart');
            if (protocolCanvas) {
                this.charts.protocol = new Chart(protocolCanvas, {
                    type: 'pie',
                    data: {
                        labels: ['TCP', 'UDP', 'ICMP'],
                        datasets: [{
                            data: [0, 0, 0],
                            backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                            borderWidth: 2,
                            borderColor: '#ffffff'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    padding: 20
                                }
                            }
                        }
                    }
                });
            }
            
            // Timeline Chart
            const timelineCanvas = document.getElementById('timelineChart');
            if (timelineCanvas) {
                this.charts.timeline = new Chart(timelineCanvas, {
                    type: 'line',
                    data: {
                        labels: [],
                        datasets: [{
                            label: 'Packets/sec',
                            data: [],
                            borderColor: '#1FB8CD',
                            backgroundColor: 'rgba(31, 184, 205, 0.1)',
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true
                            }
                        }
                    }
                });
            }
            
            // Source IPs Chart
            const sourceCanvas = document.getElementById('sourceChart');
            if (sourceCanvas) {
                this.charts.source = new Chart(sourceCanvas, {
                    type: 'bar',
                    data: {
                        labels: [],
                        datasets: [{
                            label: 'Packet Count',
                            data: [],
                            backgroundColor: '#FFC185',
                            borderColor: '#DB4545',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        indexAxis: 'y',
                        scales: {
                            x: {
                                beginAtZero: true
                            }
                        }
                    }
                });
            }
            
            // Packet Size Distribution Chart
            const sizeCanvas = document.getElementById('sizeChart');
            if (sizeCanvas) {
                this.charts.size = new Chart(sizeCanvas, {
                    type: 'bar',
                    data: {
                        labels: ['0-100', '101-500', '501-1000', '1001-1500'],
                        datasets: [{
                            label: 'Packet Count',
                            data: [0, 0, 0, 0],
                            backgroundColor: '#B4413C',
                            borderColor: '#944454',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true
                            }
                        }
                    }
                });
            }
            
            // Detailed Protocol Chart
            const detailedProtocolCanvas = document.getElementById('detailedProtocolChart');
            if (detailedProtocolCanvas) {
                this.charts.detailedProtocol = new Chart(detailedProtocolCanvas, {
                    type: 'doughnut',
                    data: {
                        labels: ['TCP', 'UDP', 'ICMP'],
                        datasets: [{
                            data: [0, 0, 0],
                            backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                            borderWidth: 2,
                            borderColor: '#ffffff'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    padding: 20
                                }
                            }
                        }
                    }
                });
            }
            
            // Detailed Timeline Chart
            const detailedTimelineCanvas = document.getElementById('detailedTimelineChart');
            if (detailedTimelineCanvas) {
                this.charts.detailedTimeline = new Chart(detailedTimelineCanvas, {
                    type: 'line',
                    data: {
                        labels: [],
                        datasets: [{
                            label: 'Packets/sec',
                            data: [],
                            borderColor: '#1FB8CD',
                            backgroundColor: 'rgba(31, 184, 205, 0.1)',
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: {
                                beginAtZero: true
                            }
                        }
                    }
                });
            }
            
            console.log('Charts initialized successfully');
        } catch (error) {
            console.error('Error initializing charts:', error);
        }
    }
    
    generateRandomPacket() {
        const protocols = ['TCP', 'UDP', 'ICMP'];
        const protocolWeights = [70, 25, 5];
        const protocol = this.weightedRandom(protocols, protocolWeights);
        
        const sourceIP = this.sampleIPs.internal[Math.floor(Math.random() * this.sampleIPs.internal.length)];
        const destIP = Math.random() > 0.3 ? 
            this.sampleIPs.external[Math.floor(Math.random() * this.sampleIPs.external.length)] :
            this.sampleIPs.internal[Math.floor(Math.random() * this.sampleIPs.internal.length)];
        
        let size, srcPort, dstPort;
        
        switch(protocol) {
            case 'TCP':
                size = Math.floor(Math.random() * 1400) + 100;
                srcPort = Math.floor(Math.random() * 65000) + 1024;
                dstPort = [80, 443, 8080, 22, 21][Math.floor(Math.random() * 5)];
                break;
            case 'UDP':
                size = Math.floor(Math.random() * 500) + 50;
                srcPort = Math.floor(Math.random() * 65000) + 1024;
                dstPort = [53, 123, 161, 514][Math.floor(Math.random() * 4)];
                break;
            case 'ICMP':
                size = 64;
                srcPort = null;
                dstPort = null;
                break;
        }
        
        return {
            timestamp: new Date(),
            source: sourceIP,
            destination: destIP,
            protocol: protocol,
            size: size,
            src_port: srcPort,
            dst_port: dstPort
        };
    }
    
    weightedRandom(items, weights) {
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < items.length; i++) {
            if (random < weights[i]) {
                return items[i];
            }
            random -= weights[i];
        }
        
        return items[items.length - 1];
    }
    
    startMonitoring() {
        console.log('Starting monitoring...');
        
        if (this.isMonitoring) {
            console.log('Already monitoring');
            return;
        }
        
        this.isMonitoring = true;
        this.startTime = new Date();
        
        // Update UI
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const statusText = document.getElementById('statusText');
        const statusDot = document.getElementById('statusDot');
        
        if (startBtn) startBtn.disabled = true;
        if (stopBtn) stopBtn.disabled = false;
        if (statusText) statusText.textContent = 'Monitoring active';
        if (statusDot) {
            statusDot.classList.add('monitoring');
            statusDot.classList.remove('stopped');
        }
        
        console.log('UI updated, starting packet generation...');
        
        // Start generating packets
        this.packetGenerationInterval = setInterval(() => {
            // Generate 1-5 packets per interval
            const packetCount = Math.floor(Math.random() * 5) + 1;
            for (let i = 0; i < packetCount; i++) {
                const packet = this.generateRandomPacket();
                this.packets.push(packet);
                
                // Keep only last 1000 packets
                if (this.packets.length > 1000) {
                    this.packets.shift();
                }
            }
            
            this.updateDashboard();
        }, 1000);
        
        console.log('Packet generation started');
    }
    
    stopMonitoring() {
        console.log('Stopping monitoring...');
        
        if (!this.isMonitoring) {
            console.log('Not currently monitoring');
            return;
        }
        
        this.isMonitoring = false;
        
        // Clear intervals
        if (this.packetGenerationInterval) {
            clearInterval(this.packetGenerationInterval);
            this.packetGenerationInterval = null;
        }
        
        // Update UI
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const statusText = document.getElementById('statusText');
        const statusDot = document.getElementById('statusDot');
        
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
        if (statusText) statusText.textContent = 'Monitoring stopped';
        if (statusDot) {
            statusDot.classList.remove('monitoring');
            statusDot.classList.add('stopped');
        }
        
        console.log('Monitoring stopped');
    }
    
    refreshData() {
        console.log('Refreshing data...');
        this.updateDashboard();
    }
    
    clearData() {
        console.log('Clearing data...');
        this.packets = [];
        this.startTime = new Date();
        this.updateDashboard();
    }
    
    toggleAutoRefresh(enabled) {
        console.log('Auto-refresh toggled:', enabled);
        
        if (enabled) {
            this.autoRefreshInterval = setInterval(() => {
                this.updateDashboard();
            }, 3000);
        } else {
            if (this.autoRefreshInterval) {
                clearInterval(this.autoRefreshInterval);
                this.autoRefreshInterval = null;
            }
        }
    }
    
    updateMetrics() {
        const totalPackets = this.packets.length;
        const duration = this.startTime ? (new Date() - this.startTime) / 1000 : 0;
        const avgSize = totalPackets > 0 ? 
            Math.round(this.packets.reduce((sum, p) => sum + p.size, 0) / totalPackets) : 0;
        
        const totalPacketsEl = document.getElementById('totalPackets');
        const captureDurationEl = document.getElementById('captureDuration');
        const avgPacketSizeEl = document.getElementById('avgPacketSize');
        
        if (totalPacketsEl) totalPacketsEl.textContent = totalPackets.toLocaleString();
        if (captureDurationEl) captureDurationEl.textContent = `${duration.toFixed(2)}s`;
        if (avgPacketSizeEl) avgPacketSizeEl.textContent = avgSize;
    }
    
    updateProtocolCharts() {
        const protocolCounts = { TCP: 0, UDP: 0, ICMP: 0 };
        this.packets.forEach(packet => {
            protocolCounts[packet.protocol]++;
        });
        
        const data = [protocolCounts.TCP, protocolCounts.UDP, protocolCounts.ICMP];
        
        // Update main protocol chart
        if (this.charts.protocol) {
            this.charts.protocol.data.datasets[0].data = data;
            this.charts.protocol.update('none');
        }
        
        // Update detailed protocol chart
        if (this.charts.detailedProtocol) {
            this.charts.detailedProtocol.data.datasets[0].data = data;
            this.charts.detailedProtocol.update('none');
        }
        
        // Update protocol stats
        this.updateProtocolStats(protocolCounts);
    }
    
    updateProtocolStats(protocolCounts) {
        const container = document.getElementById('protocolStatsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        Object.entries(protocolCounts).forEach(([protocol, count]) => {
            const item = document.createElement('div');
            item.className = 'protocol-stat-item';
            item.innerHTML = `
                <span class="protocol-name">${protocol}</span>
                <span class="protocol-count">${count}</span>
            `;
            container.appendChild(item);
        });
    }
    
    updateTimelineChart() {
        // Group packets by second for the last 60 seconds
        const now = new Date();
        const labels = [];
        const data = [];
        
        for (let i = 59; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 1000);
            labels.push(time.toLocaleTimeString());
            
            const packetsInSecond = this.packets.filter(p => {
                const packetTime = new Date(p.timestamp);
                return Math.floor(packetTime.getTime() / 1000) === Math.floor(time.getTime() / 1000);
            }).length;
            
            data.push(packetsInSecond);
        }
        
        // Update main timeline chart
        if (this.charts.timeline) {
            this.charts.timeline.data.labels = labels.slice(-20); // Show last 20 seconds
            this.charts.timeline.data.datasets[0].data = data.slice(-20);
            this.charts.timeline.update('none');
        }
        
        // Update detailed timeline chart
        if (this.charts.detailedTimeline) {
            this.charts.detailedTimeline.data.labels = labels;
            this.charts.detailedTimeline.data.datasets[0].data = data;
            this.charts.detailedTimeline.update('none');
        }
    }
    
    updateSourceChart() {
        const sourceCounts = {};
        this.packets.forEach(packet => {
            sourceCounts[packet.source] = (sourceCounts[packet.source] || 0) + 1;
        });
        
        const sorted = Object.entries(sourceCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10);
        
        if (this.charts.source) {
            this.charts.source.data.labels = sorted.map(([ip]) => ip);
            this.charts.source.data.datasets[0].data = sorted.map(([,count]) => count);
            this.charts.source.update('none');
        }
    }
    
    updateSizeChart() {
        const sizeBins = [0, 0, 0, 0]; // 0-100, 101-500, 501-1000, 1001-1500
        
        this.packets.forEach(packet => {
            if (packet.size <= 100) sizeBins[0]++;
            else if (packet.size <= 500) sizeBins[1]++;
            else if (packet.size <= 1000) sizeBins[2]++;
            else sizeBins[3]++;
        });
        
        if (this.charts.size) {
            this.charts.size.data.datasets[0].data = sizeBins;
            this.charts.size.update('none');
        }
    }
    
    updatePacketsTable() {
        const tbody = document.getElementById('packetsTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        const recentPackets = this.packets.slice(-15).reverse();
        
        recentPackets.forEach(packet => {
            const row = document.createElement('tr');
            const ports = packet.src_port ? `${packet.src_port} → ${packet.dst_port}` : 'N/A';
            
            row.innerHTML = `
                <td>${packet.timestamp.toLocaleTimeString()}</td>
                <td>${packet.source}</td>
                <td>${packet.destination}</td>
                <td><span class="protocol-${packet.protocol.toLowerCase()}">${packet.protocol}</span></td>
                <td>${packet.size}</td>
                <td>${ports}</td>
            `;
            tbody.appendChild(row);
        });
    }
    
    updateDashboard() {
        this.updateMetrics();
        this.updateProtocolCharts();
        this.updateTimelineChart();
        this.updateSourceChart();
        this.updateSizeChart();
        this.updatePacketsTable();
    }
    
    refreshCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.resize === 'function') {
                chart.resize();
            }
        });
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, creating dashboard...');
    new NetworkTrafficDashboard();
});

// Also try to initialize immediately if DOM is already loaded
if (document.readyState !== 'loading') {
    console.log('DOM already loaded, creating dashboard...');
    new NetworkTrafficDashboard();
}