import React from 'react';
import {
  Box,
  Typography,
  Button,
  Breadcrumbs,
  Link,
  Paper,
} from '@mui/material';
import {
  Home as HomeIcon,
  Description as DescriptionIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';

// Modern styling constants matching inventory detail design
const modernStyles = {
  pageContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
    minHeight: '100vh',
  },
  headerPaper: {
    background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 50%, #0d47a1 100%)',
    color: 'white',
    p: 3,
    mb: 3,
    borderRadius: 0,
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      width: '300px',
      height: '300px',
      background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
      transform: 'translate(50%, -50%)',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '200px',
      height: '200px',
      background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)',
      transform: 'translate(-50%, 50%)',
    },
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 3,
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  titleText: {
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.5px',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  subtitleText: {
    color: 'rgba(255, 255, 255, 0.85)',
    mt: 0.5,
    fontWeight: 400,
    letterSpacing: '0.3px',
  },
  breadcrumbLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 0.5,
    color: 'rgba(255, 255, 255, 0.8)',
    transition: 'all 0.2s ease',
    '&:hover': {
      color: 'white',
      textDecoration: 'none',
    },
  },
  contentContainer: {
    flex: 1,
    px: 3,
    pb: 3,
  },
  actionButton: {
    borderRadius: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    color: 'white',
    backdropFilter: 'blur(5px)',
    transition: 'all 0.2s ease',
    fontWeight: 500,
    '&:hover': {
      borderColor: 'white',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      transform: 'translateY(-1px)',
    },
  },
  actionButtonContained: {
    borderRadius: 2,
    backgroundColor: 'white',
    color: '#1976d2',
    fontWeight: 600,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: '#f5f5f5',
      transform: 'translateY(-1px)',
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.2)',
    },
  },
};

const BRidgeKepabeananLayout = ({ title, subtitle, breadcrumbs, children, actions }) => {
  return (
    <Box sx={modernStyles.pageContainer}>
      {/* Modern Header Section */}
      <Paper
        elevation={0}
        sx={modernStyles.headerPaper}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, position: 'relative', zIndex: 1 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 1 }}>
              <Box sx={modernStyles.iconBox}>
                <DescriptionIcon sx={{ fontSize: 32, color: 'white' }} />
              </Box>
              <Box>
                <Typography variant="h4" sx={modernStyles.titleText}>
                  {title}
                </Typography>
                {subtitle && (
                  <Typography variant="body2" sx={modernStyles.subtitleText}>
                    {subtitle}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
          {actions && (
            <Box sx={{ display: 'flex', gap: 1.5, position: 'relative', zIndex: 1 }}>
              {actions}
            </Box>
          )}
        </Box>

        {/* Modern Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs
            separator={<ChevronRightIcon sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: 18 }} />}
            sx={{
              position: 'relative',
              zIndex: 1,
              '& .MuiBreadcrumbs-separator': { mx: 1 },
            }}
          >
            <Link
              underline="none"
              href="/"
              sx={modernStyles.breadcrumbLink}
            >
              <HomeIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>Home</Typography>
            </Link>
            {breadcrumbs.map((item, idx) => (
              <Typography
                key={idx}
                variant="body2"
                sx={{
                  color: idx === breadcrumbs.length - 1 ? 'white' : 'rgba(255, 255, 255, 0.7)',
                  fontWeight: idx === breadcrumbs.length - 1 ? 600 : 400,
                }}
              >
                {item}
              </Typography>
            ))}
          </Breadcrumbs>
        )}
      </Paper>

      {/* Content Section */}
      <Box sx={modernStyles.contentContainer}>
        {children}
      </Box>
    </Box>
  );
};

// Export modern styles for use in child components
export const kepabeananModernStyles = {
  // Card styles
  filterCard: {
    p: 3,
    mb: 3,
    borderRadius: 3,
    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
    border: '1px solid rgba(0, 0, 0, 0.04)',
  },
  filterCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    mb: 2.5,
    pb: 2,
    borderBottom: '2px solid',
    borderImage: 'linear-gradient(90deg, #1976d2, #42a5f5, transparent) 1',
  },
  filterIconBox: {
    width: 40,
    height: 40,
    borderRadius: 2,
    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(25, 118, 210, 0.25)',
  },
  filterTitle: {
    fontWeight: 700,
    color: '#1e293b',
    letterSpacing: '-0.3px',
  },
  textField: {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      bgcolor: 'white',
      transition: 'all 0.2s ease',
      '&:hover': {
        bgcolor: 'rgba(25, 118, 210, 0.02)',
      },
      '&.Mui-focused': {
        boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.1)',
      },
    },
  },
  searchButton: {
    borderRadius: 2,
    py: 1.2,
    fontWeight: 600,
    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
    boxShadow: '0 4px 12px rgba(25, 118, 210, 0.25)',
    transition: 'all 0.2s ease',
    '&:hover': {
      background: 'linear-gradient(135deg, #1565c0 0%, #1976d2 100%)',
      boxShadow: '0 6px 16px rgba(25, 118, 210, 0.35)',
      transform: 'translateY(-1px)',
    },
  },

  // Summary card styles
  summaryCard: (gradient) => ({
    borderRadius: 3,
    background: gradient,
    color: 'white',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
    border: 'none',
    overflow: 'hidden',
    position: 'relative',
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.16)',
    },
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      width: '100px',
      height: '100px',
      background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
      transform: 'translate(30%, -30%)',
    },
  }),
  summaryCardContent: {
    position: 'relative',
    zIndex: 1,
    p: 2.5,
  },
  summaryCardLabel: {
    opacity: 0.9,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontSize: '0.7rem',
    mb: 1,
  },
  summaryCardValue: {
    fontWeight: 700,
    fontSize: '1.75rem',
    letterSpacing: '-0.5px',
  },

  // Table styles
  tableContainer: {
    borderRadius: 3,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
    border: '1px solid rgba(0, 0, 0, 0.04)',
    overflowX: 'auto',
    overflowY: 'visible',
    background: 'white',
    '& .MuiTable-root': {
      tableLayout: 'auto',
    },
  },
  tableHeader: {
    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
  },
  tableHeaderCell: {
    fontWeight: 600,
    color: 'white',
    fontSize: '0.75rem',
    py: 2,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: 'none',
  },
  tableRow: {
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: 'rgba(25, 118, 210, 0.04)',
      transform: 'scale(1.001)',
    },
    '&:nth-of-type(even)': {
      backgroundColor: 'rgba(0, 0, 0, 0.01)',
    },
  },
  tableCell: {
    py: 1.75,
    fontSize: '0.8rem',
    borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
  },
  tableCellBold: {
    py: 1.75,
    fontSize: '0.8rem',
    fontWeight: 600,
    borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
  },
  tableCellMono: {
    py: 1.75,
    fontSize: '0.8rem',
    fontFamily: 'monospace',
    borderBottom: '1px solid rgba(0, 0, 0, 0.04)',
  },
  tableNoData: {
    py: 6,
    textAlign: 'center',
  },

  // Gradient presets - darker for better contrast
  gradients: {
    blue: 'linear-gradient(135deg, #0d47a1 0%, #1565c0 100%)',
    green: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
    pink: 'linear-gradient(135deg, #880e4f 0%, #ad1457 100%)',
    orange: 'linear-gradient(135deg, #e65100 0%, #ef6c00 100%)',
    purple: 'linear-gradient(135deg, #4a148c 0%, #6a1b9a 100%)',
    teal: 'linear-gradient(135deg, #00695c 0%, #00897b 100%)',
  },

  // Export button styles
  exportButton: {
    borderRadius: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    color: 'white',
    fontWeight: 500,
    transition: 'all 0.2s ease',
    '&:hover': {
      borderColor: 'white',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
  },
  exportButtonContained: {
    borderRadius: 2,
    backgroundColor: 'white',
    color: '#1976d2',
    fontWeight: 600,
    '&:hover': {
      backgroundColor: '#f5f5f5',
    },
  },
};

export default BRidgeKepabeananLayout;
