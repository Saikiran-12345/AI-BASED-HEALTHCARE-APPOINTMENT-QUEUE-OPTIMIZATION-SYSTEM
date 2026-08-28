import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Billing from '../pages/patient/Billing';

vi.mock('../services/billingApi', () => ({
  billingApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        invoice_number: 'INV-10002',
        due_date: '2026-09-05',
        total_amount: '120.00',
        status: 'UNPAID'
      }
    ])),
  }
}));

describe('Billing Page Tests', () => {
  test('Renders invoices and Pay action buttons', async () => {
    render(<Billing />);
    const invoiceNum = await screen.findByText('INV-10002');
    expect(invoiceNum).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pay now/i })).toBeInTheDocument();
  });
});
