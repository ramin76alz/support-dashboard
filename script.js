document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const authSection = document.getElementById('auth-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const loginForm = document.getElementById('login-form');
    const toggleAuthLink = document.getElementById('toggle-auth');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const logoutBtn = document.getElementById('logout-btn');
    
    const ticketBody = document.getElementById('ticket-body');
    const riskList = document.getElementById('risk-list');

    // Sidebar & Content Sections
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    const contentSections = document.querySelectorAll('.dashboard-content');

    // Modal Elements
    const traderModal = document.getElementById('trader-modal');
    const modalContent = document.getElementById('modal-content');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const closeModalX = document.getElementById('close-modal-x');

    // --- State ---
    let isLogin = true;
    let ticketChart = null;

    const mockTraders = {
        'Alex Rivers': { email: 'alex.r@gmail.com', account: 'PRO-99283', balance: '$52,400', draw: '2.1%', style: 'Swing' },
        'Sarah Chen': { email: 's.chen@firm.com', account: 'PRO-11022', balance: '$104,200', draw: '0.8%', style: 'Scalper' },
        'Marco Rossi': { email: 'mrossi@trader.it', account: 'PRO-44291', balance: '$25,000', draw: '4.5%', style: 'Intraday' },
        'Elena Vance': { email: 'evance@city.uk', account: 'PRO-88301', balance: '$210,000', draw: '1.2%', style: 'Position' },
        'James Wilson': { email: 'jwilson@test.com', account: 'PRO-55610', balance: '$10,000', draw: '8.4%', style: 'Scalper' }
    };

    // --- Auth Logic ---
    toggleAuthLink.addEventListener('click', (e) => {
        e.preventDefault();
        isLogin = !isLogin;
        
        if (isLogin) {
            authTitle.textContent = 'Welcome Back';
            authSubtitle.textContent = 'Support Team Leader Portal';
            loginForm.querySelector('.btn-primary').textContent = 'Sign In';
            toggleAuthLink.textContent = 'Create Account';
            loginForm.parentElement.querySelector('.auth-footer span').textContent = "Don't have an account?";
        } else {
            authTitle.textContent = 'Join PropFlow';
            authSubtitle.textContent = 'Create your leader account';
            loginForm.querySelector('.btn-primary').textContent = 'Sign Up';
            toggleAuthLink.textContent = 'Sign In';
            loginForm.parentElement.querySelector('.auth-footer span').textContent = "Already have an account?";
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = loginForm.querySelector('.btn-primary');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
        btn.disabled = true;

        setTimeout(() => {
            authSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
            initializeDashboard();
        }, 1000);
    });

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        dashboardSection.classList.add('hidden');
        authSection.classList.remove('hidden');
        loginForm.reset();
        const btn = loginForm.querySelector('.btn-primary');
        btn.textContent = isLogin ? 'Sign In' : 'Sign Up';
        btn.disabled = false;
        if (ticketChart) ticketChart.destroy();
    });

    // --- Sidebar Navigation ---
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.getAttribute('data-section');

            // Update Active Link
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Switch Content
            contentSections.forEach(section => {
                if (section.id === targetSection) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });
        });
    });

    // --- Dashboard Initialization ---
    function initializeDashboard() {
        populateTickets();
        populateRiskAlerts();
        initChart();
    }

    function populateTickets() {
        const tickets = [
            { trader: 'Alex Rivers', subject: 'Payout Delay #9283', status: 'open', priority: 'high' },
            { trader: 'Sarah Chen', subject: 'KYC Verification', status: 'pending', priority: 'medium' },
            { trader: 'Marco Rossi', subject: 'Platform Connection', status: 'open', priority: 'medium' },
            { trader: 'Elena Vance', subject: 'Scaling Plan Inquiry', status: 'resolved', priority: 'low' },
            { trader: 'James Wilson', subject: 'MT5 Login Issue', status: 'pending', priority: 'high' }
        ];

        ticketBody.innerHTML = tickets.map(t => `
            <tr>
                <td><strong>${t.trader}</strong></td>
                <td>${t.subject}</td>
                <td><span class="status-badge ${t.status}">${t.status.charAt(0).toUpperCase() + t.status.slice(1)}</span></td>
                <td><span class="priority ${t.priority}">${t.priority.toUpperCase()}</span></td>
                <td><button class="btn-text manage-btn" data-trader="${t.trader}">Manage</button></td>
            </tr>
        `).join('');

        // Add Event Listeners to Manage Buttons
        document.querySelectorAll('.manage-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const traderName = btn.getAttribute('data-trader');
                showTraderModal(traderName);
            });
        });
    }

    function showTraderModal(name) {
        const data = mockTraders[name];
        modalContent.innerHTML = `
            <div class="detail-row"><span class="detail-label">Full Name</span><span class="detail-value">${name}</span></div>
            <div class="detail-row"><span class="detail-label">Email</span><span class="detail-value">${data.email}</span></div>
            <div class="detail-row"><span class="detail-label">Account ID</span><span class="detail-value">${data.account}</span></div>
            <div class="detail-row"><span class="detail-label">Equity</span><span class="detail-value">${data.balance}</span></div>
            <div class="detail-row"><span class="detail-label">Daily Drawdown</span><span class="detail-value" style="color: var(--accent-danger)">${data.draw}</span></div>
            <div class="detail-row"><span class="detail-label">Strategy</span><span class="detail-value">${data.style}</span></div>
        `;
        traderModal.classList.remove('hidden');
    }

    // Modal Close Logic
    [closeModalBtn, closeModalX].forEach(btn => {
        btn.addEventListener('click', () => traderModal.classList.add('hidden'));
    });

    traderModal.addEventListener('click', (e) => {
        if (e.target === traderModal) traderModal.classList.add('hidden');
    });

    function populateRiskAlerts() {
        const risks = [
            { user: 'ID: 44921', issue: 'Max Daily Loss Near Limit', time: '2m ago' },
            { user: 'ID: 38201', issue: 'Unusual Trading Pattern', time: '15m ago' },
            { user: 'ID: 55102', issue: 'Hedging Violation Detected', time: '45m ago' }
        ];

        riskList.innerHTML = risks.map(r => `
            <div class="risk-item">
                <i class="fas fa-exclamation-circle" style="color: var(--accent-danger)"></i>
                <div class="risk-info">
                    <h4>${r.user}</h4>
                    <p>${r.issue} • ${r.time}</p>
                </div>
            </div>
        `).join('');
    }

    function initChart() {
        const ctx = document.getElementById('ticketChart').getContext('2d');
        
        // Custom Chart.js defaults for dark theme
        Chart.defaults.color = '#94a3b8';
        Chart.defaults.borderColor = '#334155';

        ticketChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Tickets Received',
                    data: [65, 59, 80, 81, 56, 40, 35],
                    backgroundColor: '#3b82f6',
                    borderRadius: 6,
                    barThickness: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, grid: { color: '#334155' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // --- Search Simulation ---
    const searchInput = document.querySelector('.search-bar input');
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const rows = ticketBody.querySelectorAll('tr');
        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(term) ? '' : 'none';
        });
    });
});
