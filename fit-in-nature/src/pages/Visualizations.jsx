import React, { useEffect, useState, useRef } from 'react';
import * as d3 from 'd3';

const API_BASE = 'https://cs373-backend.fitinnature.me';

function Visualizations() {
  const [parks, setParks] = useState([]);
  const [centers, setCenters] = useState([]);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const barRef = useRef(null);
  const wordCloudRef = useRef(null);
  const pieRef = useRef(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [parksRes, centersRes, eventsRes] = await Promise.all([
          fetch(`${API_BASE}/api/green-spaces?per_page=300`),
          fetch(`${API_BASE}/api/visitor-centers?per_page=300`),
          fetch(`${API_BASE}/api/activities-events?per_page=300`),
        ]);

        if (!parksRes.ok || !centersRes.ok || !eventsRes.ok) {
          throw new Error('Failed to fetch Fit in Nature data');
        }

        const parksData = await parksRes.json();
        const centersData = await centersRes.json();
        const eventsData = await eventsRes.json();

        setParks(parksData.items || []);
        setCenters(centersData.items || []);
        setEvents(eventsData.items || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // -------------------------------------------------------------
  // 1. BAR CHART — PARKS PER STATE
  // -------------------------------------------------------------
  useEffect(() => {
    if (!parks.length || !barRef.current) return;

    d3.select(barRef.current).selectAll('*').remove();

    const data = d3
      .rollups(
        parks,
        (v) => v.length,
        (d) => d.state
      )
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count);

    const margin = { top: 30, right: 20, bottom: 90, left: 50 };
    const width = 850;
    const height = 380;

    const svg = d3.select(barRef.current).append('svg').attr('width', width).attr('height', height);

    const x = d3
      .scaleBand()
      .domain(data.map((d) => d.state))
      .range([margin.left, width - margin.right])
      .padding(0.3);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.count)])
      .nice()
      .range([height - margin.bottom, margin.top]);

    svg
      .append('g')
      .selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', (d) => x(d.state))
      .attr('y', (d) => y(d.count))
      .attr('width', x.bandwidth())
      .attr('height', (d) => y(0) - y(d.count))
      .attr('fill', '#4a90e2')
      .attr('rx', 6);

    const xAxis = svg
      .append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x));

    xAxis
      .selectAll('text')
      .attr('transform', 'translate(-10,10) rotate(-65)')
      .style('text-anchor', 'end')
      .attr('font-size', '11px');

    // Remove duplicate tick marks
    xAxis.selectAll('.tick line').remove();
    xAxis.selectAll('.domain').attr('stroke', '#000');

    svg.append('g').attr('transform', `translate(${margin.left},0)`).call(d3.axisLeft(y));

    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', '600')
      .text('Number of National Parks per State');
  }, [parks]);

  // -------------------------------------------------------------
  // 2. TREEMAP — VISITOR CENTER AMENITIES FREQUENCY
  // -------------------------------------------------------------
  useEffect(() => {
    if (!centers.length || !wordCloudRef.current) return;
    d3.select(wordCloudRef.current).selectAll('*').remove();
    const allAmenities = centers.flatMap((c) => {
      if (!c.filtered_amenities) return [];

      return c.filtered_amenities
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s && s.length > 0);
    });

    if (!allAmenities.length) return;

    const freq = d3.rollups(
      allAmenities,
      (v) => v.length,
      (d) => d
    );

    const data = {
      name: 'amenities',
      children: freq.map(([text, count]) => ({ name: text, value: count })),
    };

    const width = 1250;
    const height = 450;
    const titleHeight = 50;

    const svg = d3
      .select(wordCloudRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', '600')
      .text('Visitor Center Amenities Distribution');

    const treemap = d3
      .treemap()
      .size([width - 20, height - titleHeight - 20])
      .paddingInner(4)
      .paddingOuter(6)
      .round(true);

    const root = d3
      .hierarchy(data)
      .sum((d) => d.value)
      .sort((a, b) => b.value - a.value);

    treemap(root);

    const maxValue = d3.max(freq, (d) => d[1]);
    const minValue = d3.min(freq, (d) => d[1]);
    const color = d3
      .scaleSequential()
      .domain([minValue, maxValue])
      .interpolator(d3.interpolateRgb('#5B9BD5', '#003366'));

    const g = svg.append('g').attr('transform', `translate(10,${titleHeight})`);

    const tooltip = d3
      .select(wordCloudRef.current)
      .append('div')
      .style('position', 'absolute')
      .style('padding', '6px 10px')
      .style('background', '#000')
      .style('color', '#fff')
      .style('border-radius', '4px')
      .style('pointer-events', 'none')
      .style('opacity', 0);

    const cell = g
      .selectAll('g')
      .data(root.leaves())
      .join('g')
      .attr('transform', (d) => `translate(${d.x0},${d.y0})`);

    cell
      .append('rect')
      .attr('width', (d) => d.x1 - d.x0)
      .attr('height', (d) => d.y1 - d.y0)
      .attr('fill', (d) => color(d.value))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('rx', 4)

      .on('mouseover', (event, d) => {
        tooltip.style('opacity', 1).html(`<strong>${d.data.name}</strong>: ${d.value}`);
      })
      .on('mousemove', (event) => {
        const [x, y] = d3.pointer(event, wordCloudRef.current);
        tooltip.style('left', `${x + 10}px`).style('top', `${y + 10}px`);
      })
      .on('mouseout', () => tooltip.style('opacity', 0));

    cell
      .append('text')
      .attr('display', (d) => (d.x1 - d.x0 < 60 || d.y1 - d.y0 < 40 ? 'none' : 'block'))
      .attr('x', (d) => {
        const cellWidth = d.x1 - d.x0;
        return cellWidth < 70 ? cellWidth / 2 : 5;
      })
      .attr('y', (d) => {
        const cellWidth = d.x1 - d.x0;
        const cellHeight = d.y1 - d.y0;
        if (cellWidth < 50 || cellHeight < 35) return cellHeight / 2 - 8;
        return cellWidth < 70 || cellHeight < 50 ? cellHeight / 2 - 10 : 18;
      })
      .attr('text-anchor', (d) => {
        const cellWidth = d.x1 - d.x0;
        return cellWidth < 70 ? 'middle' : 'start';
      })
      .attr('font-size', (d) => {
        const cellWidth = d.x1 - d.x0;
        const cellHeight = d.y1 - d.y0;
        if (cellWidth < 50 || cellHeight < 35) return '6px';
        if (cellWidth < 70 || cellHeight < 50) return '9px';
        if (cellWidth < 90 || cellHeight < 60) return '10px';
        return '12px';
      })
      .attr('font-weight', '600')
      .attr('fill', '#fff')
      .text((d) => d.data.name)
      .each(function (d) {
        const cellWidth = d.x1 - d.x0;

        const text = d3.select(this);
        const words = d.data.name.split(/\s+/);
        const availableWidth = cellWidth - (cellWidth < 70 ? 6 : 10);

        text.text(null);

        let line = [];
        // eslint-disable-next-line no-unused-vars
        let lineNumber = 0;

        words.forEach((word) => {
          line.push(word);
          text.text(line.join(' '));

          const textLength = text.node().getComputedTextLength();

          if (textLength > availableWidth && line.length > 1) {
            line.pop();
            text.text(line.join(' '));
            line = [word];
            lineNumber++;
          }
        });
      });

    cell
      .append('text')
      .attr('x', (d) => {
        const cellWidth = d.x1 - d.x0;
        return cellWidth / 2;
      })
      .attr('y', (d) => {
        const cellWidth = d.x1 - d.x0;
        const cellHeight = d.y1 - d.y0;
        if (cellWidth < 50 || cellHeight < 35) return cellHeight / 2 + 10;
        return cellWidth < 70 || cellHeight < 50 ? cellHeight / 2 + 12 : cellHeight - 8;
      })
      .attr('text-anchor', 'middle')
      .attr('font-size', (d) => {
        const cellWidth = d.x1 - d.x0;
        const cellHeight = d.y1 - d.y0;
        if (cellWidth < 50 || cellHeight < 35) return '10px';
        if (cellWidth < 70 || cellHeight < 50) return '11px';
        return '14px';
      })
      .attr('font-weight', 'bold')
      .attr('fill', '#fff')
      .text((d) => d.value);
  }, [centers]);

  // -------------------------------------------------------------
  // 3. PIE CHART — EVENT / ACTIVITY TYPE DISTRIBUTION
  // -------------------------------------------------------------
  useEffect(() => {
    if (!events.length || !pieRef.current) return;

    d3.select(pieRef.current).selectAll('*').remove();

    const data = d3
      .rollups(
        events,
        (v) => v.length,
        (d) => d.type || 'Unknown'
      )
      .map(([type, count]) => ({ type, count }));

    const width = 900;
    const height = 600;
    const radius = Math.min(width, height) / 2 - 125;

    const svg = d3
      .select(pieRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const color = d3
      .scaleOrdinal()
      .domain(data.map((d) => d.type))
      .range(d3.schemeCategory10);

    const pieGen = d3
      .pie()
      .value((d) => d.count)
      .sort(null);
    const arcGen = d3.arc().innerRadius(0).outerRadius(radius);
    const outerArc = d3
      .arc()
      .innerRadius(radius * 1.2)
      .outerRadius(radius * 1.2);

    svg
      .selectAll('path')
      .data(pieGen(data))
      .join('path')
      .attr('d', arcGen)
      .attr('fill', (d) => color(d.data.type))
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    const pieData = pieGen(data);
    const labelPositions = [];
    const minSpacing = 20;

    pieData.forEach((d) => {
      const midangle = d.startAngle + (d.endAngle - d.startAngle) / 2;
      const isRightSide = midangle < Math.PI;
      const basePos = outerArc.centroid(d);
      basePos[0] = radius * 1.4 * (isRightSide ? 1 : -1);

      let finalY = basePos[1];
      const labelsOnSameSide = labelPositions.filter((pos) => pos.x > 0 === basePos[0] > 0);

      labelsOnSameSide.forEach((existing) => {
        if (Math.abs(finalY - existing.y) < minSpacing) {
          if (finalY > existing.y) {
            finalY = existing.y + minSpacing;
          } else {
            finalY = existing.y - minSpacing;
          }
        }
      });

      labelPositions.push({
        x: basePos[0],
        y: finalY,
        data: d,
        midangle: midangle,
      });
    });

    // Draw polylines with adjusted positions
    svg
      .selectAll('polyline')
      .data(labelPositions)
      .join('polyline')
      .attr('stroke', '#999')
      .attr('stroke-width', 1)
      .attr('fill', 'none')
      .attr('points', (d) => {
        const posA = arcGen.centroid(d.data);
        const posB = outerArc.centroid(d.data);
        const posC = [d.x, d.y];
        return [posA, posB, posC];
      });

    // Draw labels with adjusted positions
    svg
      .selectAll('text')
      .data(labelPositions)
      .join('text')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .attr('text-anchor', (d) => (d.midangle < Math.PI ? 'start' : 'end'))
      .attr('font-size', '13px')
      .attr('font-weight', '500')
      .text((d) => `${d.data.data.type} (${d.data.data.count})`);

    // Title
    svg
      .append('text')
      .attr('y', -height / 2 + 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', '600')
      .text('Events by Type');
  }, [events]);

  if (loading) {
    return <div className="text-center py-5">Loading Fit in Nature data…</div>;
  }

  if (error) {
    return <div className="text-danger py-5 text-center">{error}</div>;
  }

  return (
    <div className="container py-5">
      <h1 className="text-center mb-4">Our Visualizations</h1>

      <div className="row g-4">
        {/* Bar Chart */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div ref={barRef} className="d-flex justify-content-center" />
            </div>
          </div>
        </div>

        {/* Word Cloud */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <div ref={wordCloudRef} className="d-flex justify-content-center" />
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body d-flex justify-content-center">
              <div ref={pieRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="row mt-5">
        <div className="col-md-4 text-center">
          <h3 className="text-primary">{parks.length}</h3>
          <p>Total Green Spaces</p>
        </div>
        <div className="col-md-4 text-center">
          <h3 className="text-success">{centers.length}</h3>
          <p>Total Visitor Centers</p>
        </div>
        <div className="col-md-4 text-center">
          <h3 className="text-info">{events.length}</h3>
          <p>Total Activities / Events</p>
        </div>
      </div>

      {/* About section */}
      <div className="row mt-5">
        <div className="col-12">
          <div className="card bg-light">
            <div className="card-body">
              <h4>About These Visualizations</h4>
              <ul>
                <li>
                  <b>National Parks per State</b> — shows how park resources are distributed across
                  the country.
                </li>
                <li>
                  <b>Visitor Center Amenities Word Cloud</b> — reveals which amenities are most
                  common across all centers, giving insight into typical visitor-center resources.
                </li>
                <li>
                  <b>Events by Type Pie Chart</b> — visualizes the distribution of activity types
                  (e.g. tours, talks, volunteer events),
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Visualizations;
