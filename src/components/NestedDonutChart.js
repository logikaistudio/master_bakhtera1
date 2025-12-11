import React from 'react';
import { Box, Typography } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const NestedDonutChart = ({ warehouseDocCount, incomingDocCount }) => {
  // Data for the nested donut chart
  const innerData = [
    { name: 'Warehouse Documents', value: warehouseDocCount || 0 },
  ];

  const outerData = [
    { name: 'Incoming Documents', value: incomingDocCount || 0 },
  ];

  return (
    <Box sx={{ position: 'relative', height: '100%' }}>
      {/* Labels positioned at top left */}
      <Box sx={{
        position: 'absolute',
        top: 16,
        left: 16,
        zIndex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        padding: '8px 12px',
        borderRadius: '4px',
        fontSize: '0.875rem'
      }}>
        <Typography sx={{ color: '#4A7BFF', fontWeight: 600, fontSize: '0.875rem' }}>
          Warehouse: {warehouseDocCount || 0}
        </Typography>
        <Typography sx={{ color: '#FF7A00', fontWeight: 600, fontSize: '0.875rem', mt: 0.5 }}>
          Barang Masuk: {incomingDocCount || 0}
        </Typography>
      </Box>

      {/* Nested Donut Chart */}
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          {/* Inner Layer: Warehouse Documents (Blue) */}
          <Pie
            data={innerData}
            cx="50%"
            cy="50%"
            innerRadius={60}  // Large hole in center
            outerRadius={80}  // Inner ring thickness
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            cornerRadius={0}  // No rounded corners
            paddingAngle={0}  // No padding between segments
          >
            <Cell key="inner-cell" fill="#4A7BFF" />
          </Pie>

          {/* Outer Layer: Incoming Documents (Orange) */}
          <Pie
            data={outerData}
            cx="50%"
            cy="50%"
            innerRadius={90}  // Start after inner ring
            outerRadius={110} // Outer ring thickness
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            cornerRadius={0}  // No rounded corners
            paddingAngle={0}  // No padding between segments
          >
            <Cell key="outer-cell" fill="#FF7A00" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default NestedDonutChart;