import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import ClinicSettings from '../pages/admin/ClinicSettings';

vi.mock('../services/clinicSettingApi', () => ({
  clinicSettingApi: {
    list: vi.fn(() => Promise.resolve([
      {
        id: 1,
        key: 'MAX_SLOTS_PER_HOUR',
        value: '3',
        description: 'Limit doctor appointments load'
      }
    ])),
  }
}));

describe('ClinicSettings Page Tests', () => {
  test('Renders config settings keys', async () => {
    render(<ClinicSettings />);
    const keyElem = await screen.findByText('MAX_SLOTS_PER_HOUR');
    expect(keyElem).toBeInTheDocument();
  });
});
