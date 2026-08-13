import React, { useEffect, useState, useRef } from 'react';
import ReactApexChart from 'react-apexcharts';
import axios from 'axios';
import moment from 'moment';
import { Card, CardContent, Typography } from '@mui/material';
import AuthService from '../AuthService';
import { EVENT_MAPPINGS } from '../../AppComponents/eventMappings'; // Import event mappings

const WeekendYearComparison = ({ filteredData }) => {
  const [series, setSeries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const extractRelevantData = (data) => {
    if (!data) return {};
    return {
      regions: data.selectedRegions?.join(',') || null,
      states: data.selectedStates?.join(',') || null,
      cities: data.selectedCities?.join(',') || null,
      stores: data.selectedStores?.join(',') || null,
      deviceIDs: data.selectedDevices?.join(',') || null,
    };
  };

  const fetchData = async () => {
    if (isRequestInProgress.current) return;
    isRequestInProgress.current = true;
    setLoading(true);
    setError(null);

    const username = AuthService.getUsername();
    const { companyName } = AuthService.getUserDetails();
    const extractedData = extractRelevantData(filteredData);

    const params = {
      companyname: companyName,
      userid: username,
      Region: extractedData.regions,
      State: extractedData.states,
      City: extractedData.cities,
      Store: extractedData.stores,
      DeviceIDs: extractedData.deviceIDs,
    };

    try {
      const response = await axios.get(`${apiUrl}/HolidayAnalysis/CompareYearlyWeekendData`, { params });
      const result = response.data;

      // Fetch True Events from Local Storage
      const TrueEvents = JSON.parse(localStorage.getItem('TrueEvents')) || [];
      const activeEvents = Object.keys(TrueEvents[0] || {}).filter(
        (key) => TrueEvents[0][key]
      );

      // Process event data with date grouping
      const processEventData = (data, eventKey) => {
        const mappedKey = EVENT_MAPPINGS[eventKey] || eventKey;
        if (!activeEvents.includes(mappedKey)) return null;

        const eventCounts = data.reduce((acc, event) => {
          const weekDate = moment(event.date).startOf('week').format('YYYY-MM-DD');
          if (!acc[weekDate]) acc[weekDate] = 0;
          acc[weekDate] += event[eventKey] || 0;
          return acc;
        }, {});
        return Object.entries(eventCounts).map(([date, count]) => ({ date, count }));
      };

      // Generate series data
      const createSeries = (data, yearPrefix) => {
        return Object.keys(EVENT_MAPPINGS).map((eventKey) => {
          const readableEventName = (EVENT_MAPPINGS[eventKey] || eventKey)
          .replace(/bit\d+_/g, '')
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/bit\d+\s*/, '') // Remove "bit" and numbers
            .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
            .trim()
            .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize first letter of each word
          return {
            name: `${yearPrefix} - ${readableEventName}`,
            data: processEventData(data, eventKey),
          };
        }).filter(series => series.data); // Include only non-empty series
      };

      const currentYearSeries = createSeries(result.currentYearWeekendData, 'Current Year');
      const previousYearSeries = createSeries(result.previousYearWeekendData, 'Previous Year');

      // Consolidate unique dates
      const allDates = [...new Set([...currentYearSeries.flatMap(s => s.data.map(d => d.date)), ...previousYearSeries.flatMap(s => s.data.map(d => d.date))])].sort();
      setCategories(allDates);

      // Adjust series data to align with allDates, setting zero for missing dates
      const adjustSeriesData = series =>
        series.map(({ name, data }) => ({
          name,
          data: allDates.map(date => data.find(d => d.date === date)?.count || 0),
        }));

      setSeries([
        ...adjustSeriesData(currentYearSeries),
        ...adjustSeriesData(previousYearSeries),
      ]);
    } catch (error) {
      console.error('Error fetching data', error);
      setError('Error fetching data. Please try again later.');
    } finally {
      setLoading(false);
      isRequestInProgress.current = false;
    }
  };

  useEffect(() => {
    fetchData();
  }, [filteredData]);

  const chartOptions = {
    chart: {
      type: 'line',
      height: 350,
      toolbar: {
        show: true,
        tools: {
          download: true,
        },
        export: {
          csv: {
            filename: 'Footfall LastVSCurrent Year SatSunday', // Set the filename here
          },
        },
      },
    },
    stroke: { curve: 'smooth', width: 2 },
    xaxis: { categories, title: { text: 'Week Start Date', style: { fontSize: '14px', fontWeight: 'bold' } } },
    yaxis: { title: { text: 'Event Count', style: { fontSize: '14px', fontWeight: 'bold' } } },
    tooltip: { y: { formatter: val => `Count: ${val}` } },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -30,
      fontSize: '12px',
    },
  };

  return (
    <Card style={{ margin: '20px', padding: '20px', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <Typography variant="h5" component="div" style={{ textAlign: 'center', marginBottom: '20px', color: '#3e95cd', fontSize: 18 }}>
          Yearly Weekend Event Comparison
        </Typography>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>Loading, please wait...</div>
        ) : error ? (
          <Typography align="center" style={{ color: 'red' }}>{error}</Typography>
        ) : (
          <ReactApexChart options={chartOptions} series={series} type="line" height={350} />
        )}
      </CardContent>
    </Card>
  );
};

export default WeekendYearComparison;
