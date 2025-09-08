class APIMonitor {
    constructor() {
        this.apiUrl = 'https://sk-coursetutor-chatbot-2ruyhoabhq-ue.a.run.app';
        this.checkInterval = 5 * 60 * 1000; // 5 minutes in milliseconds
        this.isMonitoring = true;
        this.intervalId = null;
        this.logs = [];
        this.stats = {
            totalChecks: 0,
            successfulChecks: 0,
            lastCheckTime: null
        };

        this.initializeElements();
        this.bindEvents();
        this.startMonitoring();
    }

    initializeElements() {
        this.elements = {
            statusIcon: document.getElementById('statusIcon'),
            statusText: document.getElementById('statusText'),
            statusSubtext: document.getElementById('statusSubtext'),
            responseTime: document.getElementById('responseTime'),
            uptime: document.getElementById('uptime'),
            lastCheck: document.getElementById('lastCheck'),
            logs: document.getElementById('logs'),
            manualCheck: document.getElementById('manualCheck'),
            toggleMonitoring: document.getElementById('toggleMonitoring')
        };
    }

    bindEvents() {
        this.elements.manualCheck.addEventListener('click', () => {
            this.performCheck();
        });

        this.elements.toggleMonitoring.addEventListener('click', () => {
            this.toggleMonitoring();
        });
    }

    async performCheck() {
        const startTime = Date.now();
        this.updateStatus('checking', 'Checking...', 'Pinging API endpoint');

        try {
            // Use fetch with a timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

            const response = await fetch(this.apiUrl, {
                method: 'GET',
                mode: 'cors', // This will help identify CORS issues
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json, text/plain, */*',
                }
            });

            clearTimeout(timeoutId);
            const endTime = Date.now();
            const responseTime = endTime - startTime;

            this.stats.totalChecks++;
            this.stats.lastCheckTime = new Date();

            if (response.ok) {
                this.stats.successfulChecks++;
                this.updateStatus('online', 'Online', `Response: ${response.status}`);
                this.addLog('success', `API is responding (${response.status})`, responseTime);
            } else {
                this.updateStatus('offline', 'Issues Detected', `HTTP ${response.status}`);
                this.addLog('error', `HTTP ${response.status} - ${response.statusText}`, responseTime);
            }

            this.updateMetrics(responseTime);

        } catch (error) {
            this.stats.totalChecks++;
            this.stats.lastCheckTime = new Date();

            let errorMessage = 'Connection failed';
            if (error.name === 'AbortError') {
                errorMessage = 'Request timeout (30s)';
            } else if (error.message.includes('CORS')) {
                errorMessage = 'CORS policy error';
            } else if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Network error or CORS issue';
            }

            this.updateStatus('offline', 'Offline', errorMessage);
            this.addLog('error', errorMessage, null);
            this.updateMetrics(null);
        }
    }

    updateStatus(status, text, subtext) {
        this.elements.statusIcon.className = `fas fa-circle ${status}`;
        this.elements.statusText.textContent = text;
        this.elements.statusSubtext.textContent = subtext;
    }

    updateMetrics(responseTime) {
        // Update response time
        if (responseTime !== null) {
            this.elements.responseTime.textContent = responseTime;
        } else {
            this.elements.responseTime.textContent = '--';
        }

        // Update uptime percentage
        const uptimePercentage = this.stats.totalChecks > 0 
            ? Math.round((this.stats.successfulChecks / this.stats.totalChecks) * 100) 
            : 0;
        this.elements.uptime.textContent = uptimePercentage;

        // Update last check time
        if (this.stats.lastCheckTime) {
            this.elements.lastCheck.textContent = this.formatTimeAgo(this.stats.lastCheckTime);
        }
    }

    addLog(status, message, responseTime) {
        const logEntry = {
            timestamp: new Date(),
            status: status,
            message: message,
            responseTime: responseTime
        };

        this.logs.unshift(logEntry); // Add to beginning
        if (this.logs.length > 50) { // Keep only last 50 logs
            this.logs = this.logs.slice(0, 50);
        }

        this.renderLogs();
    }

    renderLogs() {
        const logsHtml = this.logs.map(log => {
            const timeStr = log.timestamp.toLocaleTimeString();
            const responseTimeStr = log.responseTime ? ` (${log.responseTime}ms)` : '';
            
            return `
                <div class="log-entry">
                    <div class="log-status ${log.status}">
                        <i class="fas ${log.status === 'success' ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                        ${log.message}${responseTimeStr}
                    </div>
                    <div class="log-time">${timeStr}</div>
                </div>
            `;
        }).join('');

        this.elements.logs.innerHTML = logsHtml || '<div class="log-entry">No checks performed yet</div>';
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return `${diffInSeconds}s`;
        } else if (diffInSeconds < 3600) {
            return `${Math.floor(diffInSeconds / 60)}m`;
        } else {
            return `${Math.floor(diffInSeconds / 3600)}h`;
        }
    }

    startMonitoring() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }

        // Perform initial check
        this.performCheck();

        // Set up interval for regular checks
        this.intervalId = setInterval(() => {
            if (this.isMonitoring) {
                this.performCheck();
            }
        }, this.checkInterval);

        // Update "last check" time every 10 seconds
        setInterval(() => {
            if (this.stats.lastCheckTime) {
                this.elements.lastCheck.textContent = this.formatTimeAgo(this.stats.lastCheckTime);
            }
        }, 10000);
    }

    toggleMonitoring() {
        this.isMonitoring = !this.isMonitoring;
        
        if (this.isMonitoring) {
            this.elements.toggleMonitoring.innerHTML = '<i class="fas fa-pause"></i> Pause';
            this.elements.toggleMonitoring.className = 'btn btn-secondary';
        } else {
            this.elements.toggleMonitoring.innerHTML = '<i class="fas fa-play"></i> Resume';
            this.elements.toggleMonitoring.className = 'btn btn-primary';
        }
    }
}

// Initialize the monitor when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new APIMonitor();
});

// Add some additional functionality for better UX
window.addEventListener('beforeunload', (event) => {
    // Warn user if they're about to close the monitoring page
    event.preventDefault();
    event.returnValue = 'Monitoring will stop if you close this page. Are you sure?';
});

// Handle visibility changes (when tab becomes inactive/active)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Tab is now hidden - monitoring continues');
    } else {
        console.log('Tab is now visible - monitoring active');
    }
});
