// ========================================================
// THE INVENTORY MANAGEMENT PLATFORM DATA CONTROLLER
// ========================================================
const InventorySystem = {
    STORAGE_KEY: "warehouse_stock_vault",
    vault: [],

    // 1. Core Loader Initializer Loop
    init() {
        // Hydrate dataset arrays with cached warehouse files or load sample items
        this.vault = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [
            { id: "sku_1", name: "Solid State Drive 1TB", qty: 45, threshold: 15 },
            { id: "sku_2", name: "UltraWide 4K Monitor", qty: 4, threshold: 8 }
        ];

        this.syncSystemState();
    },

    // 2. Add New Product Item Object into Matrix
    createItem(name, qty, threshold) {
        const newItem = {
            id: "sku_" + Math.random().toString(36).substr(2, 9),
            name: name.trim(),
            qty: parseInt(qty) || 0,
            threshold: parseInt(threshold) || 0
        };

        this.vault.push(newItem);
        this.syncSystemState();
    },

    // 3. Quick-adjust Stock Multiplier Counts Up or Down
    adjustStockQuantity(id, modifier) {
        const item = this.vault.find(sku => sku.id === id);
        if (item) {
            item.qty += modifier;
            // Guard variable from entering negative values
            if (item.qty < 0) item.qty = 0;
            
            this.syncSystemState();
        }
    },

    // 4. Wipe Selected SKU from Warehouse Ledger
    purgeItem(id) {
        this.vault = this.vault.filter(sku => sku.id !== id);
        this.syncSystemState();
    },

    syncSystemState() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.vault));
        this.calculateMetrics();
        this.renderLedgerUI();
    },

    // 5. System Analytics Engine Calculations
    calculateMetrics() {
        const totalSkus = this.vault.length;
        const totalUnits = this.vault.reduce((sum, item) => sum + item.qty, 0);
        const lowStockAlerts = this.vault.filter(item => item.qty <= item.threshold).length;

        // Balance summaries map to top metrics panel nodes
        document.getElementById('totalSkusCount').textContent = totalSkus;
        document.getElementById('totalUnitsCount').textContent = totalUnits.toLocaleString();
        document.getElementById('lowStockCount').textContent = lowStockAlerts;
    },

    // 6. Dynamic Inventory Table View Painting
    renderLedgerUI() {
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = ""; // Clear active node rows out to clean drawing canvas

        if (this.vault.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748b;">No products currently stored in active warehouse allocations.</td></tr>`;
            return;
        }

        this.vault.forEach(item => {
            const tr = document.createElement('tr');
            const isLowStock = item.qty <= item.threshold;

            tr.innerHTML = `
                <td><strong>${item.name}</strong></td>
                <td style="font-family: monospace; font-weight: 600;">${item.qty}</td>
                <td style="font-family: monospace; color:#64748b;">${item.threshold}</td>
                <td>
                    <span class="badge ${isLowStock ? 'bg-critical' : 'bg-nominal'}">
                        ${isLowStock ? 'Low Stock' : 'Nominal'}
                    </span>
                </td>
                <td>
                    <div class="qty-controls">
                        <button class="btn-qty plus-btn" data-id="${item.id}">+ Restock</button>
                        <button class="btn-qty minus-btn" data-id="${item.id}">- Sell</button>
                    </div>
                </td>
                <td><button class="btn-delete purge-btn" data-id="${item.id}">Delete</button></td>
            `;

            tbody.appendChild(tr);
        });
    }
};

// ========================================================
// CONTROLLER EVENT HANDLING INTERFACE INTERCONNECTS
// ========================================================

// Handle Inventory Form Ingestion Submissions
document.getElementById('inventoryForm').addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.getElementById('itemName');
    const qty = document.getElementById('initialQty');
    const safety = document.getElementById('safetyThreshold');

    // Route values to system core mutators
    InventorySystem.createItem(name.value, qty.value, safety.value);

    // Reset entry input targets back to blank parameters
    name.value = "";
    qty.value = "";
    safety.value = "";
});

// Event Delegation capture block handles user action clicks within dynamic table links
document.getElementById('tableBody').addEventListener('click', (event) => {
    const target = event.target;
    const selectedId = target.getAttribute('data-id');

    if (!selectedId) return;

    if (target.classList.contains('plus-btn')) {
        InventorySystem.adjustStockQuantity(selectedId, 1);
    } else if (target.classList.contains('minus-btn')) {
        InventorySystem.adjustStockQuantity(selectedId, -1);
    } else if (target.classList.contains('purge-btn')) {
        if (confirm("Are you sure you want to permanently delete this SKU line from warehouse logs?")) {
            InventorySystem.purgeItem(selectedId);
        }
    }
});

// Hook foundational application loops once HTML components compile cleanly
document.addEventListener('DOMContentLoaded', () => {
    InventorySystem.init();
});