import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import Green_Spaces from '../pages/green_spaces/Green_Spaces';
import { useModel } from '../util/useModel';

// Mock the useModel hook
jest.mock('../util/useModel', () => ({
  useModel: jest.fn(),
}));

const mockModel = {
  loading: false,
  instances: [
    {
      id: '1',
      name: 'Alpha Park',
      designation: 'National',
      todayshours: '9am - 5pm',
      proximity: 3,
      state: 'TX',
      cost: 'Free',
    },
    {
      id: '2',
      name: 'Beta Park',
      designation: 'State',
      todayshours: '10am - 6pm',
      proximity: 7,
      state: 'CA',
      cost: '$10',
    },
  ],
  page: 1,
  totalPages: 1,
  searchTerm: '',
  setPage: jest.fn(),

  // Needed by ModelControls
  selectedStates: new Set(),
  selectedDesignations: new Set(),
  cost: 'all',
};

const renderParks = () =>
  render(
    <BrowserRouter>
      <Green_Spaces />
    </BrowserRouter>
  );

describe('Green_Spaces Component', () => {
  beforeEach(() => {
    useModel.mockReturnValue({ ...mockModel });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading spinner initially', () => {
    useModel.mockReturnValue({ ...mockModel, loading: true, instances: [] });
    renderParks();
    expect(screen.getByText(/loading green spaces/i)).toBeInTheDocument();
  });

  it('renders green spaces data and pagination buttons', async () => {
    renderParks();

    await waitFor(() => {
      expect(screen.getByText('Alpha Park')).toBeInTheDocument();
      expect(screen.getByText('Beta Park')).toBeInTheDocument();
    });

    const totalLabels = screen.getAllByText((content, node) =>
      node.textContent.includes('Total green spaces:')
    );
    expect(totalLabels.length).toBeGreaterThan(0);

    const pageLabel = screen.getByText((content, node) => {
      return node?.textContent === `Page ${mockModel.page} of ${mockModel.totalPages}`;
    });
    expect(pageLabel).toBeInTheDocument();

    const prevButton = screen.getByRole('button', { name: '‹' });
    const nextButton = screen.getByRole('button', { name: '›' });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeDisabled(); // since page == totalPages == 1
  });
});
