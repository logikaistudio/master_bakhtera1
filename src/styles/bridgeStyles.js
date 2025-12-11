/**
 * Bridge Component Styling Constants
 * Provides consistent, modern, and fancy styling across all Bridge modules
 */

// Currency formatter helper - formats number to Indonesian format (1.234.567)
export const formatPrice = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString('id-ID');
};

export const BRIDGE_COLORS = {
  PRIMARY: '#0F2027', // Deep Dark Blue
  SECONDARY: '#203A43', // Dark Teal
  ACCENT: '#2C5364', // Blue/Grey
  SUCCESS: '#00b09b', // Modern Green
  WARNING: '#f7b733', // Modern Yellow
  ERROR: '#fc4a1a', // Modern Orange/Red
  INFO: '#00c6ff', // Bright Blue

  // Gradients
  GRADIENT_PRIMARY: 'linear-gradient(to right, #0F2027, #203A43, #2C5364)',
  GRADIENT_SUCCESS: 'linear-gradient(to right, #11998e, #38ef7d)',
  GRADIENT_WARNING: 'linear-gradient(to right, #f7b733, #fc4a1a)',
  GRADIENT_INFO: 'linear-gradient(to right, #00c6ff, #0072ff)',

  // Text
  TEXT_PRIMARY: '#2c3e50',
  TEXT_SECONDARY: '#7f8c8d',
  TEXT_LIGHT: '#ecf0f1',

  // Interface
  BACKGROUND: '#f4f7f6',
  PAPER: '#ffffff',
  BORDER: '1px solid rgba(0,0,0,0.08)',
  BOX_SHADOW: '0 4px 20px 0 rgba(0,0,0,0.05)',
  BOX_SHADOW_HOVER: '0 8px 30px 0 rgba(0,0,0,0.1)'
};

export const BRIDGE_TYPOGRAPHY = {
  HEADER: {
    variant: 'h4',
    sx: {
      fontWeight: '800',
      background: BRIDGE_COLORS.GRADIENT_PRIMARY,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      mb: 1,
      fontFamily: '"Outfit", "Inter", "Roboto", sans-serif',
      letterSpacing: '-0.5px'
    }
  },
  SUBTITLE: {
    variant: 'body1',
    sx: {
      color: BRIDGE_COLORS.TEXT_SECONDARY,
      fontFamily: '"Outfit", "Inter", sans-serif',
      mb: 3
    }
  },
  TABLE_HEADER: {
    color: BRIDGE_COLORS.TEXT_LIGHT,
    fontWeight: '700',
    fontSize: '0.875rem',
    fontFamily: '"Inter", sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  CARD_TITLE: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: BRIDGE_COLORS.TEXT_PRIMARY,
    fontFamily: '"Outfit", sans-serif'
  }
};

export const BRIDGE_STYLES = {
  // Modern Page Header - Gray background with bottom line
  PAGE_HEADER: {
    bgcolor: '#f5f5f5',
    px: 4,
    py: 3,
    mb: 0,
    borderBottom: '1px solid #e0e0e0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mx: -3,
    mt: -3,
    width: 'calc(100% + 48px)'
  },
  PAGE_HEADER_TITLE: {
    fontWeight: 700,
    fontSize: '1.75rem',
    color: '#1a1a1a',
    letterSpacing: '-0.5px',
    mb: 0.5
  },
  PAGE_HEADER_SUBTITLE: {
    color: '#666666',
    fontSize: '0.875rem'
  },
  PAGE_HEADER_BUTTON: {
    background: '#2C5364',
    color: 'white',
    borderRadius: '8px',
    textTransform: 'none',
    fontWeight: 600,
    px: 3,
    py: 1,
    boxShadow: '0 2px 8px rgba(44, 83, 100, 0.3)',
    '&:hover': {
      background: '#1a3a47',
      boxShadow: '0 4px 12px rgba(44, 83, 100, 0.4)',
    }
  },
  HEADER_CONTAINER: {
    mb: 4,
    pb: 3,
    borderBottom: '1px solid rgba(0,0,0,0.05)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  MODERN_CARD: {
    borderRadius: '16px',
    boxShadow: BRIDGE_COLORS.BOX_SHADOW,
    background: '#ffffff',
    border: '1px solid rgba(255,255,255,0.8)',
    transition: 'all 0.3s ease',
    overflow: 'hidden',
    '&:hover': {
      boxShadow: BRIDGE_COLORS.BOX_SHADOW_HOVER,
      transform: 'translateY(-2px)'
    }
  },
  TABLE_PAPER: {
    borderRadius: '12px',
    boxShadow: BRIDGE_COLORS.BOX_SHADOW,
    overflow: 'hidden',
    border: BRIDGE_COLORS.BORDER
  },
  TABLE_HEAD_ROW: {
    background: BRIDGE_COLORS.GRADIENT_PRIMARY
  },
  TABLE_CELL_HEADER: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.75rem',
    fontFamily: '"Inter", sans-serif',
    py: 1.5,
    textTransform: 'uppercase',
    letterSpacing: '0.3px'
  },
  TABLE_CELL_BODY: {
    fontSize: '0.8rem',
    fontFamily: '"Inter", sans-serif',
    py: 1.25,
    color: '#333'
  },
  TABLE_ROW_DENSE: {
    py: 1,
    '&:hover': {
      backgroundColor: 'rgba(0,0,0,0.02)'
    }
  },
  BUTTON_PRIMARY: {
    background: BRIDGE_COLORS.GRADIENT_PRIMARY,
    color: 'white',
    borderRadius: '8px',
    textTransform: 'none',
    fontWeight: '600',
    px: 3,
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
    '&:hover': {
      boxShadow: '0 6px 15px rgba(0,0,0,0.3)',
      opacity: 0.95
    }
  },
  BUTTON_SUCCESS: {
    background: BRIDGE_COLORS.GRADIENT_SUCCESS,
    color: 'white',
    borderRadius: '8px',
    textTransform: 'none',
    fontWeight: '600',
    boxShadow: '0 4px 10px rgba(56, 239, 125, 0.3)',
  },
  CHIP: {
    fontWeight: '600',
    borderRadius: '8px',
    '&.MuiChip-colorSuccess': {
      background: 'rgba(0, 176, 155, 0.1)',
      color: '#00b09b',
      border: '1px solid rgba(0, 176, 155, 0.2)'
    },
    '&.MuiChip-colorWarning': {
      background: 'rgba(247, 183, 51, 0.1)',
      color: '#orange', // Simplified for visibility
      border: '1px solid rgba(247, 183, 51, 0.2)'
    },
    '&.MuiChip-colorPrimary': {
      background: 'rgba(15, 32, 39, 0.1)',
      color: '#0F2027',
      border: '1px solid rgba(15, 32, 39, 0.2)'
    }
  },
  // Pipeline / Kanban Styles
  PIPELINE_CONTAINER: {
    display: 'flex',
    gap: 3,
    overflowX: 'auto',
    pb: 4,
    minHeight: 'calc(100vh - 200px)',
    alignItems: 'flex-start'
  },
  PIPELINE_COLUMN: {
    minWidth: 320,
    width: 320,
    background: '#f8f9fa',
    borderRadius: '16px',
    p: 2,
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 'calc(100vh - 250px)'
  },
  PIPELINE_COLUMN_HEADER: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 2,
    px: 1
  },
  ORDER_CARD: {
    background: 'white',
    borderRadius: '12px',
    p: 2,
    mb: 2,
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    transition: 'all 0.2s ease',
    border: '1px solid transparent',
    cursor: 'pointer',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
      borderColor: BRIDGE_COLORS.ACCENT
    }
  },

  // ===== MODERN DIALOG STYLES =====
  DIALOG_TITLE: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
    color: 'white',
    py: 2,
    px: 3
  },
  DIALOG_TITLE_ALT: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: BRIDGE_COLORS.GRADIENT_PRIMARY,
    color: 'white',
    py: 2,
    px: 3
  },
  DIALOG_CONTENT: {
    mt: 2,
    p: 3,
    maxHeight: '80vh',
    overflowY: 'auto',
    bgcolor: '#fafbfc'
  },
  DIALOG_ACTIONS: {
    p: 3,
    borderTop: '1px solid rgba(0,0,0,0.08)',
    bgcolor: '#fafbfc'
  },

  // ===== FORM CARD STYLES =====
  FORM_CARD: {
    mb: 3,
    borderRadius: 3,
    background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
    border: '1px solid rgba(0,0,0,0.05)'
  },
  FORM_CARD_CONTENT: {
    p: 3
  },
  FORM_CARD_HEADER: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    mb: 3,
    pb: 2,
    borderBottom: '2px solid',
    borderImage: 'linear-gradient(90deg, #1976d2, #42a5f5, transparent) 1'
  },
  FORM_CARD_ICON: {
    width: 48,
    height: 48,
    borderRadius: 2,
    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
  },
  FORM_CARD_TITLE: {
    fontWeight: 700,
    color: '#1e293b',
    letterSpacing: '-0.5px'
  },
  FORM_CARD_SUBTITLE: {
    color: 'text.secondary',
    fontSize: '0.875rem'
  },

  // ===== FORM SECTION STYLES (colored boxes) =====
  FORM_SECTION_BLUE: {
    p: 2.5,
    borderRadius: 2,
    bgcolor: 'rgba(25, 118, 210, 0.04)',
    border: '1px solid rgba(25, 118, 210, 0.1)',
    mb: 2
  },
  FORM_SECTION_PURPLE: {
    p: 2.5,
    borderRadius: 2,
    bgcolor: 'rgba(156, 39, 176, 0.04)',
    border: '1px solid rgba(156, 39, 176, 0.1)',
    mb: 2
  },
  FORM_SECTION_GREEN: {
    p: 2.5,
    borderRadius: 2,
    bgcolor: 'rgba(76, 175, 80, 0.04)',
    border: '1px solid rgba(76, 175, 80, 0.1)',
    mb: 2
  },
  FORM_SECTION_ORANGE: {
    p: 2.5,
    borderRadius: 2,
    bgcolor: 'rgba(255, 152, 0, 0.04)',
    border: '1px solid rgba(255, 152, 0, 0.1)',
    mb: 2
  },
  FORM_SECTION_TEAL: {
    p: 2.5,
    borderRadius: 2,
    bgcolor: 'rgba(0, 150, 136, 0.04)',
    border: '1px solid rgba(0, 150, 136, 0.1)',
    mb: 2
  },
  FORM_SECTION_LABEL: {
    mb: 2,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontSize: '0.75rem'
  },

  // ===== INPUT FIELD STYLES =====
  INPUT_MODERN: {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      bgcolor: 'white',
      '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.02)' },
      '&.Mui-focused': {
        boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.1)'
      }
    }
  },

  // ===== SUMMARY BOX STYLES =====
  SUMMARY_BOX: {
    p: 3,
    borderRadius: 3,
    background: BRIDGE_COLORS.GRADIENT_PRIMARY,
    color: 'white'
  },
  SUMMARY_BOX_SUCCESS: {
    p: 3,
    borderRadius: 3,
    background: BRIDGE_COLORS.GRADIENT_SUCCESS,
    color: 'white'
  },
  SUMMARY_ROW: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    py: 1,
    borderBottom: '1px solid rgba(255,255,255,0.1)'
  },

  // ===== STAT CARD GRADIENT STYLES =====
  STAT_CARD_BLUE: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  STAT_CARD_PINK: {
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  STAT_CARD_GREEN: {
    background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
  },
  STAT_CARD_CYAN: {
    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  STAT_CARD_ORANGE: {
    background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  },

  // Icon button in header
  ICON_BTN_WHITE: {
    color: 'white',
    '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
  }
};

// Helper function to create header container
export const createHeaderContainer = () => BRIDGE_STYLES.HEADER_CONTAINER;

// Helper function to create table header cell
export const createTableHeaderCell = () => BRIDGE_STYLES.TABLE_CELL_HEADER;

// Form section label colors
export const SECTION_COLORS = {
  blue: '#1976d2',
  purple: '#9c27b0',
  green: '#4caf50',
  orange: '#ff9800',
  teal: '#009688'
};
