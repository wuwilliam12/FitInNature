import React, { useEffect, useState, useRef } from 'react';
import * as d3 from 'd3';

const GOTVOTES_API = 'https://api.gotvotes.me';

function DeveloperVisualizations() {
  const [candidates, setCandidates] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Refs for D3 chart containers
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);
  const scatterChartRef = useRef(null);

  // Fetch data from GotVotes API
  useEffect(() => {
    async function fetchData() {
      try {
        const [candidatesRes, locationsRes] = await Promise.all([
          fetch(`${GOTVOTES_API}/api/candidates?per_page=100`),
          fetch(`${GOTVOTES_API}/api/locations?per_page=300`),
        ]);

        if (!candidatesRes.ok || !locationsRes.ok) {
          throw new Error('Failed to fetch data from GotVotes API');
        }

        const candidatesData = await candidatesRes.json();
        const locationsData = await locationsRes.json();

        // API returns array directly, not wrapped in object
        setCandidates(Array.isArray(candidatesData) ? candidatesData : []);
        setLocations(Array.isArray(locationsData) ? locationsData : []);
      } catch (err) {
        console.error('Error fetching GotVotes data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Bar Chart: Candidate Funding by Party
  useEffect(() => {
    if (!candidates.length || !barChartRef.current) return;

    // Clear previous chart
    d3.select(barChartRef.current).selectAll('*').remove();

    // Aggregate funding by party
    const partyFunding = d3.rollup(
      candidates,
      (v) => d3.sum(v, (d) => d.funding_level || 0),
      (d) => d.party || 'Unknown'
    );

    // Shorten party labels for display
    const shortenParty = (party) => {
      if (party === 'DEMOCRATIC PARTY') return 'Democratic';
      if (party === 'REPUBLICAN PARTY') return 'Republican';
      return party;
    };

    const data = Array.from(partyFunding, ([party, funding]) => ({
      party,
      partyShort: shortenParty(party),
      funding,
    })).sort((a, b) => b.funding - a.funding);
    console.log(data);

    // Chart dimensions
    const margin = { top: 40, right: 80, bottom: 60, left: 80 };
    const width = 500 - margin.left - margin.right;
    const height = 350 - margin.top - margin.bottom;

    const svg = d3
      .select(barChartRef.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const x = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.funding)])
      .range([0, width]);

    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.partyShort))
      .range([0, height])
      .padding(0.3);

    // Color scale
    const color = d3
      .scaleOrdinal()
      .domain(['DEMOCRATIC PARTY', 'REPUBLICAN PARTY', 'Unknown'])
      .range(['#2166ac', '#b2182b', '#999999']);

    // Bars
    svg
      .selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', 0)
      .attr('y', (d) => y(d.partyShort))
      .attr('width', 0)
      .attr('height', y.bandwidth())
      .attr('fill', (d) => color(d.party))
      .attr('rx', 4)
      .transition()
      .duration(800)
      .attr('width', (d) => x(d.funding));

    // Value labels
    svg
      .selectAll('.value-label')
      .data(data)
      .join('text')
      .attr('class', 'value-label')
      .attr('x', (d) => x(d.funding) + 5)
      .attr('y', (d) => y(d.partyShort) + y.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('fill', '#333')
      .attr('font-size', '12px')
      .text((d) => `$${(d.funding / 1000000).toFixed(1)}M`);

    // Axes
    svg
      .append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((d) => `$${d / 1000000}M`)
      )
      .selectAll('text')
      .attr('font-size', '11px');

    svg.append('g').call(d3.axisLeft(y)).selectAll('text').attr('font-size', '11px');

    // Title
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', -15)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('Total Candidate Funding by Party');
  }, [candidates]);

  // Pie Chart: Candidates by Incumbent Status
  useEffect(() => {
    if (!candidates.length || !pieChartRef.current) return;

    // Clear previous chart
    d3.select(pieChartRef.current).selectAll('*').remove();

    // Aggregate by incumbent status
    const statusCounts = d3.rollup(
      candidates,
      (v) => v.length,
      (d) => d.incumbent_status || 'Unknown'
    );

    const data = Array.from(statusCounts, ([status, count]) => ({
      status,
      count,
    }));

    // Chart dimensions
    const width = 400;
    const height = 350;
    const radius = Math.min(width, height) / 2 - 40;

    const svg = d3
      .select(pieChartRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // Color scale
    const color = d3
      .scaleOrdinal()
      .domain(['Incumbent', 'Challenger', 'Open seat', 'Unknown'])
      .range(['#4daf4a', '#377eb8', '#ff7f00', '#999999']);

    // Pie generator
    const pie = d3
      .pie()
      .value((d) => d.count)
      .sort(null);

    // Arc generator
    const arc = d3
      .arc()
      .innerRadius(radius * 0.5)
      .outerRadius(radius);

    const outerArc = d3
      .arc()
      .innerRadius(radius * 0.9)
      .outerRadius(radius * 0.9);

    // Draw slices
    const slices = svg
      .selectAll('path')
      .data(pie(data))
      .join('path')
      .attr('fill', (d) => color(d.data.status))
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .each(function () {
        this._current = { startAngle: 0, endAngle: 0 };
      });

    slices
      .transition()
      .duration(800)
      .attrTween('d', function (d) {
        const interpolate = d3.interpolate(this._current, d);
        this._current = interpolate(1);
        return (t) => arc(interpolate(t));
      });

    // Labels
    svg
      .selectAll('text.label')
      .data(pie(data))
      .join('text')
      .attr('class', 'label')
      .attr('transform', (d) => `translate(${outerArc.centroid(d)})`)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d) => ((d.startAngle + d.endAngle) / 2 < Math.PI ? 'start' : 'end'))
      .attr('font-size', '12px')
      .text((d) => `${d.data.status} (${d.data.count})`);

    // Title
    svg
      .append('text')
      .attr('y', -height / 2 + 20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('Candidates by Incumbent Status');

    // Center text
    svg
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.2em')
      .attr('font-size', '24px')
      .attr('font-weight', 'bold')
      .text(candidates.length);

    svg
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.2em')
      .attr('font-size', '12px')
      .attr('fill', '#666')
      .text('Total Candidates');
  }, [candidates]);

  // Scatter Plot: Population vs Spanish Speaking Percentage
  useEffect(() => {
    if (!locations.length || !scatterChartRef.current) return;

    // Clear previous chart
    d3.select(scatterChartRef.current).selectAll('*').remove();

    // Filter locations with valid data
    const validLocations = locations.filter(
      (loc) => loc.county_population && loc.county_population > 0 && loc.spanish_pct != null
    );

    // Chart dimensions
    const width = 750;
    const height = 450;
    const margin = { top: 50, right: 40, bottom: 70, left: 80 };

    const svg = d3
      .select(scatterChartRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    // X scale: Population (log scale for better distribution)
    const minPop = d3.min(validLocations, (d) => d.county_population);
    const maxPop = d3.max(validLocations, (d) => d.county_population);
    const xScale = d3
      .scaleLog()
      .domain([minPop * 0.8, maxPop * 1.2])
      .range([margin.left, width - margin.right]);

    // Y scale: Spanish speaking percentage
    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(validLocations, (d) => d.spanish_pct) * 1.1])
      .range([height - margin.bottom, margin.top]);

    // Color scale based on Spanish percentage (using Reds for better visibility)
    const maxSpanish = d3.max(validLocations, (d) => d.spanish_pct);
    const colorScale = d3.scaleSequential(d3.interpolateReds).domain([-10, maxSpanish]);

    // Add X axis
    svg
      .append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(5).tickFormat(d3.format(',.0f')))
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('transform', 'rotate(-35)')
      .attr('text-anchor', 'end')
      .attr('dx', '-0.5em')
      .attr('dy', '0.5em');

    // Add Y axis
    svg
      .append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(
        d3
          .axisLeft(yScale)
          .ticks(8)
          .tickFormat((d) => d + '%')
      )
      .selectAll('text')
      .attr('font-size', '11px');

    // X axis label
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height - 20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '13px')
      .attr('font-weight', 'bold')
      .text('County Population (log scale)');

    // Y axis label
    svg
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .attr('font-size', '13px')
      .attr('font-weight', 'bold')
      .text('Spanish Speaking (%)');

    // Title
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('County Population vs Spanish Speaking Percentage');

    // Tooltip
    const tooltip = d3
      .select(scatterChartRef.current)
      .append('div')
      .style('position', 'absolute')
      .style('background', 'rgba(0,0,0,0.85)')
      .style('color', 'white')
      .style('padding', '10px 14px')
      .style('border-radius', '6px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000);

    // Draw scatter points
    svg
      .selectAll('circle')
      .data(validLocations)
      .join('circle')
      .attr('cx', (d) => xScale(d.county_population))
      .attr('cy', (d) => yScale(d.spanish_pct))
      .attr('r', 0)
      .attr('fill', (d) => colorScale(d.spanish_pct))
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .attr('opacity', 0.75)
      .on('mouseover', function (event, d) {
        d3.select(this).attr('opacity', 1).attr('stroke-width', 2).attr('r', 10);
        const [x, y] = d3.pointer(event, scatterChartRef.current); // << key fix
        const formatNum = d3.format(',');
        tooltip
          .style('opacity', 1)
          .html(
            `<strong>${d.county} County</strong><br/>` +
              `Population: ${formatNum(d.county_population)}<br/>` +
              `Spanish Speaking: ${d.spanish_pct}%`
          )
          .style('left', `${x + 15}px`)
          .style('top', `${y - 10}px`);
      })
      .on('mouseout', function () {
        d3.select(this).attr('opacity', 0.75).attr('stroke-width', 1).attr('r', 7);
        tooltip.style('opacity', 0);
      })
      .transition()
      .duration(800)
      .delay((d, i) => i * 2)
      .attr('r', 7);
  }, [locations]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading GotVotes data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Error Loading Data</h4>
          <p>{error}</p>
          <hr />
          <p className="mb-0">Unable to connect to the GotVotes API. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="mb-4 text-center">Developer Visualizations</h1>

      <div className="row g-4">
        {/* Bar Chart */}
        <div className="col-lg-6">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Candidate Funding by Party</h5>
              <p className="card-text text-muted small">
                Total campaign funding aggregated by political party affiliation.
              </p>
              <div ref={barChartRef} className="d-flex justify-content-center"></div>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="col-lg-6">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Candidates by Status</h5>
              <p className="card-text text-muted small">
                Distribution of candidates by their incumbent status (Incumbent, Challenger, or Open
                Seat).
              </p>
              <div ref={pieChartRef} className="d-flex justify-content-center"></div>
            </div>
          </div>
        </div>

        {/* Scatter Plot */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Population vs Spanish Speaking Percentage</h5>
              <p className="card-text text-muted small">
                Scatter plot showing the relationship between county population and Spanish speaking
                percentage across Texas counties.
              </p>
              <div
                ref={scatterChartRef}
                className="d-flex justify-content-center"
                style={{ position: 'relative' }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="row mt-5">
        <div className="col-12">
          <div className="card bg-light">
            <div className="card-body">
              <h5 className="card-title">Data Summary</h5>
              <div className="row text-center">
                <div className="col-md-4">
                  <h3 className="text-primary">{candidates.length}</h3>
                  <p className="text-muted mb-0">Candidates</p>
                </div>
                <div className="col-md-4">
                  <h3 className="text-success">{locations.length}</h3>
                  <p className="text-muted mb-0">Polling Locations</p>
                </div>
                <div className="col-md-4">
                  <h3 className="text-info">
                    $
                    {(
                      candidates.reduce((sum, c) => sum + (c.funding_level || 0), 0) / 1000000
                    ).toFixed(1)}
                    M
                  </h3>
                  <p className="text-muted mb-0">Total Funding</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About the Visualizations */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">About These Visualizations</h5>
              <h6>Visualization Types:</h6>
              <ul>
                <li>
                  <strong>Bar Chart:</strong> Displays total campaign funding aggregated by
                  political party, showing the financial landscape of Texas elections.
                </li>
                <li>
                  <strong>Donut Chart:</strong> Shows the distribution of candidates by their
                  incumbent status, providing insight into election competitiveness.
                </li>
                <li>
                  <strong>Scatter Plot:</strong> Shows the correlation between county population and
                  Spanish speaking percentage, revealing demographic patterns across Texas.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeveloperVisualizations;
