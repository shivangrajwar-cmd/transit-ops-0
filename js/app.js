/* ====================================
   TransitOps Fleet Management ERP
   Main JavaScript File
   ==================================== */

// Theme Management
const ThemeManager = {
    init() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    },
    
    toggle() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    },
    
    set(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }
};

// Sidebar Management
const SidebarManager = {
    init() {
        this.sidebar = document.querySelector('.sidebar');
        this.mainContent = document.querySelector('.main-content');
        this.menuToggle = document.querySelector('.menu-toggle');
        
        if (this.menuToggle) {
            this.menuToggle.addEventListener('click', () => this.toggle());
        }
        
        // Close sidebar on mobile when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && 
                this.sidebar && 
                this.sidebar.classList.contains('active') && 
                !this.sidebar.contains(e.target) && 
                !e.target.closest('.menu-toggle')) {
                this.close();
            }
        });
    },
    
    toggle() {
        this.sidebar.classList.toggle('active');
        document.querySelector('.overlay')?.classList.toggle('active');
    },
    
    close() {
        this.sidebar.classList.remove('active');
        document.querySelector('.overlay')?.classList.remove('active');
    }
};

// Notifications Panel
const NotificationsPanel = {
    init() {
        this.panel = document.querySelector('.notifications-panel');
        this.overlay = document.querySelector('.overlay');
        
        // Toggle notifications
        document.querySelectorAll('[data-toggle="notifications"]').forEach(btn => {
            btn.addEventListener('click', () => this.toggle());
        });
        
        // Close on overlay click
        if (this.overlay) {
            this.overlay.addEventListener('click', () => this.close());
        }
        
        // Close button
        document.querySelectorAll('[data-close="notifications"]').forEach(btn => {
            btn.addEventListener('click', () => this.close());
        });
    },
    
    toggle() {
        this.panel.classList.toggle('active');
        this.overlay.classList.toggle('active');
    },
    
    close() {
        this.panel.classList.remove('active');
        this.overlay.classList.remove('active');
    }
};

// Table Management
const TableManager = {
    init() {
        this.initSearch();
        this.initFilters();
        this.initPagination();
        this.initSort();
    },
    
    initSearch() {
        const searchInputs = document.querySelectorAll('.table-search');
        searchInputs.forEach(input => {
            input.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const tableId = input.dataset.table;
                const table = document.getElementById(tableId);
                if (!table) return;
                
                const rows = table.querySelectorAll('tbody tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(searchTerm) ? '' : 'none';
                });
            });
        });
    },
    
    initFilters() {
        const filterSelects = document.querySelectorAll('.table-filter');
        filterSelects.forEach(select => {
            select.addEventListener('change', () => this.applyFilters());
        });
    },
    
    applyFilters() {
        const filters = {};
        document.querySelectorAll('.table-filter').forEach(select => {
            if (select.value) {
                filters[select.dataset.column] = select.value;
            }
        });
        
        const table = document.querySelector('.data-table tbody');
        if (!table) return;
        
        const rows = table.querySelectorAll('tr');
        rows.forEach(row => {
            let show = true;
            Object.keys(filters).forEach(column => {
                const cell = row.querySelector(`[data-${column}]`);
                if (cell && cell.dataset[column] !== filters[column]) {
                    show = false;
                }
            });
            row.style.display = show ? '' : 'none';
        });
    },
    
    initPagination() {
        document.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const page = btn.dataset.page;
                // Implement pagination logic
                console.log('Navigate to page:', page);
            });
        });
    },
    
    initSort() {
        document.querySelectorAll('.sortable').forEach(header => {
            header.addEventListener('click', () => {
                const column = header.dataset.sort;
                const direction = header.dataset.direction === 'asc' ? 'desc' : 'asc';
                header.dataset.direction = direction;
                // Implement sort logic
                console.log('Sort by:', column, direction);
            });
        });
    }
};

// Charts (using Chart.js concepts - implement with actual library)
const ChartManager = {
    init() {
        this.initPieCharts();
        this.initBarCharts();
        this.initLineCharts();
    },
    
    initPieCharts() {
        // Vehicle Status Distribution
        const vehicleStatusCtx = document.getElementById('vehicleStatusChart');
        if (vehicleStatusCtx) {
            // Chart.js would be initialized here
            console.log('Vehicle Status Chart initialized');
        }
        
        // Trip Status Distribution
        const tripStatusCtx = document.getElementById('tripStatusChart');
        if (tripStatusCtx) {
            console.log('Trip Status Chart initialized');
        }
    },
    
    initBarCharts() {
        // Monthly Fuel Cost
        const fuelCostCtx = document.getElementById('fuelCostChart');
        if (fuelCostCtx) {
            console.log('Fuel Cost Chart initialized');
        }
        
        // Fleet Utilization
        const utilizationCtx = document.getElementById('utilizationChart');
        if (utilizationCtx) {
            console.log('Fleet Utilization Chart initialized');
        }
    },
    
    initLineCharts() {
        // Operational Cost Trend
        const costTrendCtx = document.getElementById('costTrendChart');
        if (costTrendCtx) {
            console.log('Cost Trend Chart initialized');
        }
    }
};

// Modal Management
const ModalManager = {
    init() {
        // Open modals
        document.querySelectorAll('[data-modal]').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = trigger.dataset.modal;
                this.open(modalId);
            });
        });
        
        // Close modals
        document.querySelectorAll('[data-close-modal]').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                const modal = closeBtn.closest('.modal');
                this.close(modal.id);
            });
        });
        
        // Close on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', () => {
                const modal = overlay.closest('.modal');
                this.close(modal.id);
            });
        });
    },
    
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },
    
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
};

// Form Validation
const FormValidator = {
    init() {
        document.querySelectorAll('form[data-validate]').forEach(form => {
            form.addEventListener('submit', (e) => {
                if (!this.validate(form)) {
                    e.preventDefault();
                }
            });
        });
    },
    
    validate(form) {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                this.showError(field, 'This field is required');
                isValid = false;
            } else {
                this.clearError(field);
            }
            
            // Email validation
            if (field.type === 'email' && field.value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(field.value)) {
                    this.showError(field, 'Please enter a valid email');
                    isValid = false;
                }
            }
        });
        
        return isValid;
    },
    
    showError(field, message) {
        const errorEl = field.parentElement.querySelector('.error-message');
        if (!errorEl) {
            const error = document.createElement('span');
            error.className = 'error-message';
            error.style.color = 'var(--danger)';
            error.style.fontSize = 'var(--font-size-xs)';
            error.style.marginTop = 'var(--spacing-xs)';
            error.style.display = 'block';
            error.textContent = message;
            field.parentElement.appendChild(error);
        }
        field.style.borderColor = 'var(--danger)';
    },
    
    clearError(field) {
        const errorEl = field.parentElement.querySelector('.error-message');
        if (errorEl) {
            errorEl.remove();
        }
        field.style.borderColor = '';
    }
};

// Toast Notifications
const ToastManager = {
    init() {
        this.container = document.createElement('div');
        this.container.className = 'toast-container';
        this.container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 3000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(this.container);
    },
    
    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 20px;
            background: var(--white);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            border-left: 4px solid var(--${type === 'success' ? 'success' : type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'info'});
            animation: slideIn 0.3s ease;
            min-width: 300px;
        `;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        toast.innerHTML = `
            <i class="fas ${icons[type]}" style="color: var(--${type === 'success' ? 'success' : type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'info'})"></i>
            <span style="flex: 1; color: var(--gray-700);">${message}</span>
            <button onclick="this.parentElement.remove()" style="color: var(--gray-400); cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
};

// Dropdown Management
const DropdownManager = {
    init() {
        document.querySelectorAll('.dropdown').forEach(dropdown => {
            const trigger = dropdown.querySelector('.dropdown-trigger');
            const menu = dropdown.querySelector('.dropdown-menu');
            
            if (trigger && menu) {
                trigger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.closeAll();
                    menu.classList.toggle('active');
                });
            }
        });
        
        document.addEventListener('click', () => this.closeAll());
    },
    
    closeAll() {
        document.querySelectorAll('.dropdown-menu.active').forEach(menu => {
            menu.classList.remove('active');
        });
    }
};

// Tab Management
const TabManager = {
    init() {
        document.querySelectorAll('.tabs').forEach(tabContainer => {
            const triggers = tabContainer.querySelectorAll('.tab-trigger');
            const contents = tabContainer.parentElement.querySelectorAll('.tab-content');
            
            triggers.forEach(trigger => {
                trigger.addEventListener('click', () => {
                    const target = trigger.dataset.tab;
                    
                    triggers.forEach(t => t.classList.remove('active'));
                    contents.forEach(c => c.classList.remove('active'));
                    
                    trigger.classList.add('active');
                    document.getElementById(target)?.classList.add('active');
                });
            });
        });
    }
};

// Export Functions
const ExportManager = {
    init() {
        document.querySelectorAll('[data-export]').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.export;
                const tableId = btn.dataset.table;
                this.export(type, tableId);
            });
        });
    },
    
    export(type, tableId) {
        const table = document.getElementById(tableId);
        if (!table) return;
        
        if (type === 'csv') {
            this.exportCSV(table);
        } else if (type === 'pdf') {
            this.exportPDF(table);
        }
    },
    
    exportCSV(table) {
        const rows = Array.from(table.querySelectorAll('tr'));
        const csvContent = rows.map(row => {
            const cells = Array.from(row.querySelectorAll('th, td'));
            return cells.map(cell => `"${cell.textContent.trim()}"`).join(',');
        }).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'export.csv';
        a.click();
        URL.revokeObjectURL(url);
        
        ToastManager.show('CSV exported successfully!', 'success');
    },
    
    exportPDF(table) {
        // In a real implementation, you would use a library like jsPDF
        ToastManager.show('PDF export would be implemented with jsPDF library', 'info');
    }
};

// Initialize All Managers
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    SidebarManager.init();
    NotificationsPanel.init();
    TableManager.init();
    ChartManager.init();
    ModalManager.init();
    FormValidator.init();
    ToastManager.init();
    DropdownManager.init();
    TabManager.init();
    ExportManager.init();
    
    console.log('TransitOps Fleet Management ERP initialized');
});

// Utility Functions
const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    },
    
    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
    },
    
    formatNumber(num) {
        return new Intl.NumberFormat('en-US').format(num);
    },
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};