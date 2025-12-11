/**
 * Finance Service for Bridge Module
 * Handles auto-journal generation, COA, and financial calculations
 */

// Chart of Accounts
const DEFAULT_COA = [
    { code: '1000', name: 'Kas', type: 'Asset', normalBalance: 'Debit' },
    { code: '1100', name: 'Bank', type: 'Asset', normalBalance: 'Debit' },
    { code: '1200', name: 'Piutang Usaha', type: 'Asset', normalBalance: 'Debit' },
    { code: '1300', name: 'Persediaan', type: 'Asset', normalBalance: 'Debit' },
    { code: '2100', name: 'Hutang Usaha', type: 'Liability', normalBalance: 'Credit' },
    { code: '2200', name: 'Hutang Lainnya', type: 'Liability', normalBalance: 'Credit' },
    { code: '3000', name: 'Modal', type: 'Equity', normalBalance: 'Credit' },
    { code: '3100', name: 'Laba Ditahan', type: 'Equity', normalBalance: 'Credit' },
    { code: '4000', name: 'Pendapatan Jasa', type: 'Revenue', normalBalance: 'Credit' },
    { code: '4100', name: 'Pendapatan Lainnya', type: 'Revenue', normalBalance: 'Credit' },
    { code: '5000', name: 'Biaya Operasional', type: 'Expense', normalBalance: 'Debit' },
    { code: '5100', name: 'Biaya Gaji', type: 'Expense', normalBalance: 'Debit' },
    { code: '5200', name: 'Biaya Transportasi', type: 'Expense', normalBalance: 'Debit' },
    { code: '5300', name: 'Biaya Administrasi', type: 'Expense', normalBalance: 'Debit' },
];

const STORAGE_KEYS = {
    COA: 'bridge_finance_coa',
    JOURNALS: 'bridge_finance_journals',
    CASH_BANK: 'bridge_finance_cash_bank',
};

const financeService = {
    // ==================== COA Management ====================
    getCOA: () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.COA);
            if (stored) return JSON.parse(stored);
            // Initialize with defaults
            localStorage.setItem(STORAGE_KEYS.COA, JSON.stringify(DEFAULT_COA));
            return DEFAULT_COA;
        } catch (e) {
            console.error('Error getting COA:', e);
            return DEFAULT_COA;
        }
    },

    saveCOA: (coa) => {
        localStorage.setItem(STORAGE_KEYS.COA, JSON.stringify(coa));
    },

    getAccountByCode: (code) => {
        const coa = financeService.getCOA();
        return coa.find(acc => acc.code === code);
    },

    // ==================== Journal Management ====================
    getJournals: () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.JOURNALS);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Error getting journals:', e);
            return [];
        }
    },

    saveJournals: (journals) => {
        localStorage.setItem(STORAGE_KEYS.JOURNALS, JSON.stringify(journals));
    },

    createJournal: (journalData) => {
        const journals = financeService.getJournals();
        const newJournal = {
            id: `JRN-${Date.now()}`,
            date: new Date().toISOString(),
            ...journalData,
            createdAt: new Date().toISOString(),
        };
        journals.push(newJournal);
        financeService.saveJournals(journals);
        return newJournal;
    },

    // ==================== Auto Journal Generation ====================
    generateJournalsFromBridge: () => {
        const journals = [];

        // Get Bridge data
        const invoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');
        const operationalCosts = JSON.parse(localStorage.getItem('bridge_operational_costs') || '[]');
        const existingJournals = financeService.getJournals();
        const existingRefs = new Set(existingJournals.map(j => j.reference));

        // Generate journals from customer invoices
        invoices.forEach(invoice => {
            const ref = `INV-${invoice.id}`;
            if (!existingRefs.has(ref)) {
                // Invoice created - Debit AR, Credit Revenue
                journals.push({
                    id: `JRN-INV-${invoice.id}`,
                    date: invoice.createdAt || invoice.date || new Date().toISOString(),
                    reference: ref,
                    description: `Invoice ${invoice.invoiceNumber || invoice.id} - ${invoice.customerName || 'Customer'}`,
                    debitAccount: '1200', // Piutang
                    creditAccount: '4000', // Pendapatan
                    amount: invoice.totalAmount || invoice.amount || 0,
                    type: 'invoice',
                    status: invoice.status || 'unpaid',
                    createdAt: new Date().toISOString(),
                });

                // If paid, create payment journal
                if (invoice.status === 'paid' || invoice.status === 'Paid') {
                    journals.push({
                        id: `JRN-PAY-${invoice.id}`,
                        date: invoice.paidDate || new Date().toISOString(),
                        reference: `PAY-${invoice.id}`,
                        description: `Pembayaran Invoice ${invoice.invoiceNumber || invoice.id}`,
                        debitAccount: '1100', // Bank
                        creditAccount: '1200', // Piutang
                        amount: invoice.totalAmount || invoice.amount || 0,
                        type: 'payment_received',
                        createdAt: new Date().toISOString(),
                    });
                }
            }
        });

        // Generate journals from operational costs
        operationalCosts.forEach(cost => {
            const ref = `COST-${cost.id}`;
            if (!existingRefs.has(ref)) {
                journals.push({
                    id: `JRN-COST-${cost.id}`,
                    date: cost.date || new Date().toISOString(),
                    reference: ref,
                    description: cost.description || cost.name || 'Biaya Operasional',
                    debitAccount: '5000', // Biaya Operasional
                    creditAccount: '2100', // Hutang
                    amount: cost.amount || cost.totalAmount || 0,
                    type: 'expense',
                    vendorName: cost.vendorName,
                    createdAt: new Date().toISOString(),
                });
            }
        });

        // Save new journals
        if (journals.length > 0) {
            const allJournals = [...existingJournals, ...journals];
            financeService.saveJournals(allJournals);
        }

        return journals;
    },

    // ==================== Cash & Bank ====================
    getCashBankTransactions: () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEYS.CASH_BANK);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            return [];
        }
    },

    calculateCashBankSummary: () => {
        const journals = financeService.getJournals();
        let cashIn = 0;
        let cashOut = 0;

        journals.forEach(j => {
            const amount = j.amount || 0;
            // Cash/Bank received (debit to cash/bank accounts)
            if (j.debitAccount === '1000' || j.debitAccount === '1100') {
                cashIn += amount;
            }
            // Cash/Bank paid (credit from cash/bank accounts)
            if (j.creditAccount === '1000' || j.creditAccount === '1100') {
                cashOut += amount;
            }
        });

        return { cashIn, cashOut, balance: cashIn - cashOut };
    },

    // ==================== AR (Accounts Receivable) ====================
    getARSummary: () => {
        const invoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');
        const now = new Date();

        const arData = invoices
            .filter(inv => inv.status !== 'paid' && inv.status !== 'Paid')
            .map(inv => {
                const dueDate = new Date(inv.dueDate || inv.createdAt);
                const daysOverdue = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24));

                let aging = 'Current';
                if (daysOverdue > 90) aging = '>90 Days';
                else if (daysOverdue > 60) aging = '61-90 Days';
                else if (daysOverdue > 30) aging = '31-60 Days';
                else if (daysOverdue > 0) aging = '1-30 Days';

                return {
                    ...inv,
                    daysOverdue: Math.max(0, daysOverdue),
                    aging,
                    amount: inv.totalAmount || inv.amount || 0,
                };
            });

        const total = arData.reduce((sum, ar) => sum + ar.amount, 0);
        const aging = {
            current: arData.filter(ar => ar.aging === 'Current').reduce((s, a) => s + a.amount, 0),
            '1-30': arData.filter(ar => ar.aging === '1-30 Days').reduce((s, a) => s + a.amount, 0),
            '31-60': arData.filter(ar => ar.aging === '31-60 Days').reduce((s, a) => s + a.amount, 0),
            '61-90': arData.filter(ar => ar.aging === '61-90 Days').reduce((s, a) => s + a.amount, 0),
            '>90': arData.filter(ar => ar.aging === '>90 Days').reduce((s, a) => s + a.amount, 0),
        };

        return { items: arData, total, aging, count: arData.length };
    },

    // ==================== AP (Accounts Payable) ====================
    getAPSummary: () => {
        const costs = JSON.parse(localStorage.getItem('bridge_operational_costs') || '[]');
        const now = new Date();

        const apData = costs
            .filter(c => c.status !== 'paid' && c.status !== 'Paid')
            .map(cost => {
                const dueDate = new Date(cost.dueDate || cost.date);
                const daysOverdue = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24));

                let aging = 'Current';
                if (daysOverdue > 90) aging = '>90 Days';
                else if (daysOverdue > 60) aging = '61-90 Days';
                else if (daysOverdue > 30) aging = '31-60 Days';
                else if (daysOverdue > 0) aging = '1-30 Days';

                return {
                    ...cost,
                    daysOverdue: Math.max(0, daysOverdue),
                    aging,
                    amount: cost.amount || cost.totalAmount || 0,
                };
            });

        const total = apData.reduce((sum, ap) => sum + ap.amount, 0);
        const aging = {
            current: apData.filter(ap => ap.aging === 'Current').reduce((s, a) => s + a.amount, 0),
            '1-30': apData.filter(ap => ap.aging === '1-30 Days').reduce((s, a) => s + a.amount, 0),
            '31-60': apData.filter(ap => ap.aging === '31-60 Days').reduce((s, a) => s + a.amount, 0),
            '61-90': apData.filter(ap => ap.aging === '61-90 Days').reduce((s, a) => s + a.amount, 0),
            '>90': apData.filter(ap => ap.aging === '>90 Days').reduce((s, a) => s + a.amount, 0),
        };

        return { items: apData, total, aging, count: apData.length };
    },

    // ==================== General Ledger ====================
    getGeneralLedger: (accountCode = null) => {
        const journals = financeService.getJournals();
        const coa = financeService.getCOA();

        const ledgerByAccount = {};

        // Initialize all accounts
        coa.forEach(acc => {
            ledgerByAccount[acc.code] = {
                ...acc,
                entries: [],
                balance: 0,
            };
        });

        // Process journals
        journals.forEach(j => {
            const amount = j.amount || 0;

            // Debit entry
            if (ledgerByAccount[j.debitAccount]) {
                ledgerByAccount[j.debitAccount].entries.push({
                    date: j.date,
                    reference: j.reference,
                    description: j.description,
                    debit: amount,
                    credit: 0,
                });
                ledgerByAccount[j.debitAccount].balance += amount;
            }

            // Credit entry
            if (ledgerByAccount[j.creditAccount]) {
                ledgerByAccount[j.creditAccount].entries.push({
                    date: j.date,
                    reference: j.reference,
                    description: j.description,
                    debit: 0,
                    credit: amount,
                });
                ledgerByAccount[j.creditAccount].balance -= amount;
            }
        });

        if (accountCode) {
            return ledgerByAccount[accountCode] || null;
        }

        return Object.values(ledgerByAccount);
    },

    // ==================== Financial Reports ====================
    getTrialBalance: () => {
        const ledger = financeService.getGeneralLedger();
        let totalDebit = 0;
        let totalCredit = 0;

        const trialBalance = ledger.map(acc => {
            const debit = acc.balance > 0 ? acc.balance : 0;
            const credit = acc.balance < 0 ? Math.abs(acc.balance) : 0;
            totalDebit += debit;
            totalCredit += credit;

            return {
                code: acc.code,
                name: acc.name,
                type: acc.type,
                debit,
                credit,
            };
        }).filter(acc => acc.debit !== 0 || acc.credit !== 0);

        return { accounts: trialBalance, totalDebit, totalCredit };
    },

    getProfitLoss: () => {
        const ledger = financeService.getGeneralLedger();

        const revenue = ledger
            .filter(a => a.type === 'Revenue')
            .reduce((sum, a) => sum + Math.abs(a.balance), 0);

        const expenses = ledger
            .filter(a => a.type === 'Expense')
            .reduce((sum, a) => sum + Math.abs(a.balance), 0);

        return {
            revenue,
            expenses,
            netProfit: revenue - expenses,
            revenueAccounts: ledger.filter(a => a.type === 'Revenue'),
            expenseAccounts: ledger.filter(a => a.type === 'Expense'),
        };
    },

    getBalanceSheet: () => {
        const ledger = financeService.getGeneralLedger();
        const profitLoss = financeService.getProfitLoss();

        const assets = ledger.filter(a => a.type === 'Asset');
        const liabilities = ledger.filter(a => a.type === 'Liability');
        const equity = ledger.filter(a => a.type === 'Equity');

        const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
        const totalLiabilities = liabilities.reduce((sum, a) => sum + Math.abs(a.balance), 0);
        const totalEquity = equity.reduce((sum, a) => sum + Math.abs(a.balance), 0) + profitLoss.netProfit;

        return {
            assets,
            liabilities,
            equity,
            totalAssets,
            totalLiabilities,
            totalEquity,
            netProfit: profitLoss.netProfit,
        };
    },

    // ==================== Dashboard Stats ====================
    getDashboardStats: () => {
        const cashBank = financeService.calculateCashBankSummary();
        const ar = financeService.getARSummary();
        const ap = financeService.getAPSummary();
        const profitLoss = financeService.getProfitLoss();

        return {
            totalCash: cashBank.balance,
            cashIn: cashBank.cashIn,
            cashOut: cashBank.cashOut,
            totalAR: ar.total,
            arCount: ar.count,
            totalAP: ap.total,
            apCount: ap.count,
            revenue: profitLoss.revenue,
            expenses: profitLoss.expenses,
            netProfit: profitLoss.netProfit,
        };
    },

    // ==================== COA CRUD Operations ====================
    addAccount: (accountData) => {
        const coa = financeService.getCOA();
        // Check if code already exists
        if (coa.find(a => a.code === accountData.code)) {
            throw new Error('Kode akun sudah ada');
        }
        const newAccount = {
            ...accountData,
            createdAt: new Date().toISOString(),
        };
        coa.push(newAccount);
        coa.sort((a, b) => a.code.localeCompare(b.code));
        financeService.saveCOA(coa);
        return newAccount;
    },

    updateAccount: (code, accountData) => {
        const coa = financeService.getCOA();
        const index = coa.findIndex(a => a.code === code);
        if (index === -1) {
            throw new Error('Akun tidak ditemukan');
        }
        coa[index] = { ...coa[index], ...accountData, updatedAt: new Date().toISOString() };
        financeService.saveCOA(coa);
        return coa[index];
    },

    deleteAccount: (code) => {
        const coa = financeService.getCOA();
        const journals = financeService.getJournals();
        // Check if account is used in journals
        const isUsed = journals.some(j => j.debitAccount === code || j.creditAccount === code);
        if (isUsed) {
            throw new Error('Akun ini sudah digunakan dalam jurnal, tidak dapat dihapus');
        }
        const filtered = coa.filter(a => a.code !== code);
        financeService.saveCOA(filtered);
        return true;
    },

    // ==================== Manual Journal Entry ====================
    createManualJournal: (journalData) => {
        const journals = financeService.getJournals();
        const newJournal = {
            id: `JRN-MAN-${Date.now()}`,
            date: journalData.date || new Date().toISOString(),
            reference: journalData.reference || `MAN-${Date.now()}`,
            description: journalData.description,
            debitAccount: journalData.debitAccount,
            creditAccount: journalData.creditAccount,
            amount: parseFloat(journalData.amount) || 0,
            type: 'manual',
            notes: journalData.notes || '',
            createdAt: new Date().toISOString(),
        };
        journals.push(newJournal);
        financeService.saveJournals(journals);
        return newJournal;
    },

    updateJournal: (id, journalData) => {
        const journals = financeService.getJournals();
        const index = journals.findIndex(j => j.id === id);
        if (index === -1) {
            throw new Error('Jurnal tidak ditemukan');
        }
        // Only allow editing manual journals
        if (journals[index].type !== 'manual') {
            throw new Error('Hanya jurnal manual yang dapat diedit');
        }
        journals[index] = {
            ...journals[index],
            ...journalData,
            amount: parseFloat(journalData.amount) || journals[index].amount,
            updatedAt: new Date().toISOString()
        };
        financeService.saveJournals(journals);
        return journals[index];
    },

    deleteJournal: (id) => {
        const journals = financeService.getJournals();
        const journal = journals.find(j => j.id === id);
        if (!journal) {
            throw new Error('Jurnal tidak ditemukan');
        }
        // Only allow deleting manual journals
        if (journal.type !== 'manual') {
            throw new Error('Hanya jurnal manual yang dapat dihapus');
        }
        const filtered = journals.filter(j => j.id !== id);
        financeService.saveJournals(filtered);
        return true;
    },

    // ==================== Payment Recording ====================
    recordCustomerPayment: (invoiceId, paymentData) => {
        // Get invoice from Bridge
        const invoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');
        const invoiceIndex = invoices.findIndex(inv => inv.id === invoiceId);

        if (invoiceIndex === -1) {
            throw new Error('Invoice tidak ditemukan');
        }

        const invoice = invoices[invoiceIndex];
        const paymentAmount = parseFloat(paymentData.amount) || invoice.totalAmount || invoice.amount || 0;
        const paymentMethod = paymentData.method || 'bank'; // 'cash' or 'bank'
        const cashAccount = paymentMethod === 'cash' ? '1000' : '1100';

        // Create payment journal
        const journals = financeService.getJournals();
        const paymentJournal = {
            id: `JRN-RCPT-${Date.now()}`,
            date: paymentData.date || new Date().toISOString(),
            reference: `RCPT-${invoiceId}`,
            description: `Penerimaan pembayaran Invoice ${invoice.invoiceNumber || invoiceId} - ${invoice.customerName || 'Customer'}`,
            debitAccount: cashAccount,
            creditAccount: '1200', // Piutang
            amount: paymentAmount,
            type: 'payment_received',
            invoiceId: invoiceId,
            paymentMethod: paymentMethod,
            notes: paymentData.notes || '',
            createdAt: new Date().toISOString(),
        };
        journals.push(paymentJournal);
        financeService.saveJournals(journals);

        // Update invoice status in Bridge
        invoices[invoiceIndex] = {
            ...invoice,
            status: 'Paid',
            paidDate: paymentData.date || new Date().toISOString(),
            paymentMethod: paymentMethod,
            paymentAmount: paymentAmount,
        };
        localStorage.setItem('bridgeInvoices', JSON.stringify(invoices));

        return paymentJournal;
    },

    recordVendorPayment: (costId, paymentData) => {
        // Get operational cost from Bridge
        const costs = JSON.parse(localStorage.getItem('bridge_operational_costs') || '[]');
        const costIndex = costs.findIndex(c => c.id === costId);

        if (costIndex === -1) {
            throw new Error('Biaya operasional tidak ditemukan');
        }

        const cost = costs[costIndex];
        const paymentAmount = parseFloat(paymentData.amount) || cost.amount || cost.totalAmount || 0;
        const paymentMethod = paymentData.method || 'bank';
        const cashAccount = paymentMethod === 'cash' ? '1000' : '1100';

        // Create payment journal
        const journals = financeService.getJournals();
        const paymentJournal = {
            id: `JRN-PYMT-${Date.now()}`,
            date: paymentData.date || new Date().toISOString(),
            reference: `PYMT-${costId}`,
            description: `Pembayaran ke ${cost.vendorName || 'Vendor'} - ${cost.description || costId}`,
            debitAccount: '2100', // Hutang
            creditAccount: cashAccount,
            amount: paymentAmount,
            type: 'payment_made',
            costId: costId,
            paymentMethod: paymentMethod,
            notes: paymentData.notes || '',
            createdAt: new Date().toISOString(),
        };
        journals.push(paymentJournal);
        financeService.saveJournals(journals);

        // Update cost status in Bridge
        costs[costIndex] = {
            ...cost,
            status: 'Paid',
            paidDate: paymentData.date || new Date().toISOString(),
            paymentMethod: paymentMethod,
            paymentAmount: paymentAmount,
        };
        localStorage.setItem('bridge_operational_costs', JSON.stringify(costs));

        return paymentJournal;
    },

    // Get unpaid invoices for payment
    getUnpaidInvoices: () => {
        const invoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');
        return invoices.filter(inv => inv.status !== 'Paid' && inv.status !== 'paid');
    },

    // Get unpaid costs for payment
    getUnpaidCosts: () => {
        const costs = JSON.parse(localStorage.getItem('bridge_operational_costs') || '[]');
        return costs.filter(c => c.status !== 'Paid' && c.status !== 'paid');
    },
};

export default financeService;
