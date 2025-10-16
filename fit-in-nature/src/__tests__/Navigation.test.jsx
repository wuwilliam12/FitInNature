import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navigation from '../pages/components/Navigation';

describe('Navigation Component', () => {
  const setup = () =>
    render(
      <BrowserRouter>
        <Navigation />
      </BrowserRouter>
    );

  it('renders all navigation links', () => {
    setup();

    expect(screen.getByText(/About/i)).toBeInTheDocument();
    expect(screen.getByText(/Green Spaces/i)).toBeInTheDocument();
    expect(screen.getByText(/Activities\s*\/\s*Events/i)).toBeInTheDocument();
    expect(screen.getByText(/Visitor Centers/i)).toBeInTheDocument();
  });

  it('renders brand/logo container', () => {
    setup();
    expect(screen.getByRole('link', { name: '' })).toHaveAttribute('href', '/');
  });

  it('contains correct navigation link paths', () => {
    setup();

    expect(screen.getByRole('link', { name: /About/i })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: /Green Spaces/i })).toHaveAttribute('href', '/models/green_spaces');
    expect(screen.getByRole('link', { name: /Activities\s*\/\s*Events/i })).toHaveAttribute(
      'href',
      '/models/activities_events'
    );
    expect(screen.getByRole('link', { name: /Visitor Centers/i })).toHaveAttribute(
      'href',
      '/models/visitor_centers'
    );
  });
});