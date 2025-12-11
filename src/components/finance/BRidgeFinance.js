/**
 * BRidgeFinance - Main Finance Module Container
 * Integrates all finance sub-components with tabbed navigation
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Tabs,
    Tab,
    Typography,
    Card,
    Paper,
    Button,
    Alert,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    AccountBalance as AccountBalanceIcon,
    Receipt as ReceiptIcon,
    LocalAtm as CashIcon,
    TrendingUp as ARIcon,
    TrendingDown as APIcon,
    MenuBook as LedgerIcon,
    Assessment as ReportIcon,
    Sync as SyncIcon,
    Payment as PaymentIcon,
} from '@mui/icons-material';

import FinanceDashboard from './FinanceDashboard';
import ChartOfAccounts from './ChartOfAccounts';
import JournalList from './JournalList';
import CashBank from './CashBank';
import ARSummary from './ARSummary';
import APSummary from './APSummary';
import GeneralLedger from './GeneralLedger';
import FinancialReports from './FinancialReports';
import PaymentRecording from './PaymentRecording';
import financeService from '../../services/financeService';
import { BRIDGE_STYLES } from '../../styles/bridgeStyles';

const BRidgeFinance = ({ onNotification }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [syncStatus, setSyncStatus] = useState(null);

    // Sync journals from Bridge data on mount
    useEffect(() => {
        handleSyncJournals();
    }, []);

    const handleSyncJournals = useCallback(() => {
        try {
            const newJournals = financeService.generateJournalsFromBridge();
            if (newJournals.length > 0) {
                setSyncStatus({ type: 'success', message: `${newJournals.length} jurnal baru dibuat dari data Bridge` });
                setTimeout(() => setSyncStatus(null), 5000);
            }
        } catch (error) {
            setSyncStatus({ type: 'error', message: 'Gagal sinkronisasi jurnal' });
        }
    }, []);

    const tabs = [
        { label: 'Dashboard', icon: <DashboardIcon />, component: FinanceDashboard },
        { label: 'Payment', icon: <PaymentIcon />, component: PaymentRecording },
        { label: 'Cash & Bank', icon: <CashIcon />, component: CashBank },
        { label: 'Piutang (AR)', icon: <ARIcon />, component: ARSummary },
        { label: 'Hutang (AP)', icon: <APIcon />, component: APSummary },
        { label: 'Jurnal', icon: <ReceiptIcon />, component: JournalList },
        { label: 'Buku Besar', icon: <LedgerIcon />, component: GeneralLedger },
        { label: 'Laporan', icon: <ReportIcon />, component: FinancialReports },
        { label: 'Chart of Accounts', icon: <AccountBalanceIcon />, component: ChartOfAccounts },
    ];

    const ActiveComponent = tabs[activeTab].component;

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa' }}>
            {/* Header */}
            <Box
                sx={{
                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                    color: 'white',
                    p: 3,
                    mb: 0,
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                            Finance Management
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            Financial Transaction & Reporting
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<SyncIcon />}
                        onClick={handleSyncJournals}
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                        }}
                    >
                        Sync dari Bridge
                    </Button>
                </Box>
            </Box>

            {/* Sync Status Alert */}
            {syncStatus && (
                <Alert
                    severity={syncStatus.type}
                    sx={{ mx: 3, mt: 2 }}
                    onClose={() => setSyncStatus(null)}
                >
                    {syncStatus.message}
                </Alert>
            )}

            {/* Navigation Tabs */}
            <Paper
                elevation={0}
                sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'white',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={(e, v) => setActiveTab(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{
                        px: 2,
                        '& .MuiTab-root': {
                            minHeight: 64,
                            textTransform: 'none',
                            fontWeight: 500,
                            fontSize: '0.9rem',
                        },
                        '& .Mui-selected': {
                            color: '#1e3a5f',
                        },
                        '& .MuiTabs-indicator': {
                            bgcolor: '#1e3a5f',
                            height: 3,
                        },
                    }}
                >
                    {tabs.map((tab, index) => (
                        <Tab
                            key={index}
                            icon={tab.icon}
                            label={tab.label}
                            iconPosition="start"
                            sx={{ gap: 1 }}
                        />
                    ))}
                </Tabs>
            </Paper>

            {/* Content Area */}
            <Box sx={{ p: 3 }}>
                <ActiveComponent onNotification={onNotification} onRefresh={handleSyncJournals} />
            </Box>
        </Box>
    );
};

export default BRidgeFinance;
