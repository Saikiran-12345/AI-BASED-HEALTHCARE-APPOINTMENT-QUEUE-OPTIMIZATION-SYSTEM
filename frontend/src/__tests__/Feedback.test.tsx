import { describe, test, expect, vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Feedback from '../pages/patient/Feedback';

vi.mock('../services/feedbackApi', () => ({
  feedbackApi: {
    list: vi.fn(() => Promise.resolve([])),
    create: vi.fn(() => Promise.resolve({})),
  }
}));

vi.mock('../services/doctorApi', () => ({
  doctorApi: {
    listProfiles: vi.fn(() => Promise.resolve([
      { id: 1, first_name: 'Gregory', last_name: 'House', specialization: 'Diagnostics' }
    ])),
  }
}));

describe('Feedback Page Tests', () => {
  test('Renders feedback submit form inputs', async () => {
    render(<Feedback />);
    const commentsInput = await screen.findByPlaceholderText('Provide specific clinical review details...');
    expect(commentsInput).toBeInTheDocument();
  });
});
