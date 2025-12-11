import React from 'react';
import { render } from '@testing-library/react';
import NestedDonutChart from './NestedDonutChart';

describe('NestedDonutChart Component', () => {
  test('renders with correct data and colors', () => {
    const { getByText } = render(<NestedDonutChart warehouseDocCount={150} incomingDocCount={200} />);

    // Check if labels are rendered with correct values
    expect(getByText('Warehouse: 150')).toBeInTheDocument();
    expect(getByText('Barang Masuk: 200')).toBeInTheDocument();

    // Check if labels have correct colors
    const warehouseLabel = getByText('Warehouse: 150');
    const incomingLabel = getByText('Barang Masuk: 200');

    expect(warehouseLabel).toHaveStyle('color: #4A7BFF');
    expect(incomingLabel).toHaveStyle('color: #FF7A00');
  });

  test('renders with zero values', () => {
    const { getByText } = render(<NestedDonutChart warehouseDocCount={0} incomingDocCount={0} />);

    expect(getByText('Warehouse: 0')).toBeInTheDocument();
    expect(getByText('Barang Masuk: 0')).toBeInTheDocument();
  });

  test('handles undefined values', () => {
    const { getByText } = render(<NestedDonutChart />);

    expect(getByText('Warehouse: 0')).toBeInTheDocument();
    expect(getByText('Barang Masuk: 0')).toBeInTheDocument();
  });
});