import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Green_Spaces from '../pages/green_spaces/Green_Spaces';

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        items: [],
        total_pages: 1,
        total_items: 0,
      }),
  })
);

describe('Green_Spaces Component', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('renders loading state initially', () => {
    render(
      <BrowserRouter>
        <Green_Spaces />
      </BrowserRouter>
    );
    expect(screen.getByText(/Loading parks/i)).toBeInTheDocument();
  });

  it('renders green spaces data after loading', async () => {
    const mockData = {
      items: [
        {
          name: 'Test Park',
          address: 'Test Address',
          entrance_fees: 'Free',
          location: 'Test Location',
        },
      ],
      total_pages: 1,
      total_items: 1,
    };

    fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    render(
      <BrowserRouter>
        <Green_Spaces />
      </BrowserRouter>
    );

    expect(await screen.findByText('Test Park')).toBeInTheDocument();
  });

  it('filters parks by cost correctly', async () => {
    const mockData = {
      items: [
        { name: 'Free Park', entrance_fees: 'Free' },
        { name: 'Paid Park', entrance_fees: '$10' },
      ],
      total_pages: 1,
      total_items: 2,
    };

    fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    );

    render(
      <BrowserRouter>
        <Green_Spaces />
      </BrowserRouter>
    );

    const costFilter = await screen.findByLabelText(/Cost:/i);
    fireEvent.change(costFilter, { target: { value: 'free' } });

    expect(await screen.findByText('Free Park')).toBeInTheDocument();
    expect(screen.queryByText('Paid Park')).not.toBeInTheDocument();
  });
});