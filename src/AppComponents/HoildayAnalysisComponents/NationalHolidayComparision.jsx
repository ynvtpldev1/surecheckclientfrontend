import React, { useEffect, useState, useRef } from 'react';
import ApexCharts from 'react-apexcharts';
import axios from 'axios';
import moment from 'moment';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography } from '@mui/material';
import { EVENT_MAPPINGS } from '../../AppComponents/eventMappings'; // Import event mappings

const holidays = [
  { date: '2024-01-26', label: 'Republic Day 2024' },
  { date: '2023-01-26', label: 'Republic Day 2023' },
  // Add the rest of the holidays...
];

// Create a date-to-label map for quick lookup
const holidayMap = holidays.reduce((map, holiday) => {
  map[holiday.date] = holiday.label;
  return map;
}, {});

const NationalHolidayComparison = ({ filteredData }) => {
  const [chartData, setChartData] = useState({
    series: [],
    options: {
      chart: {
        type: 'bar',
        stacked: true,
        toolbar: {
          show: true,
          tools: {
            download: true,
          },
          export: {
            csv: {
              filename: 'Footfall National Holiday Comparison', // Set the filename here
            },
          },
        },
      },
      xaxis: {
        categories: [],
      },
      legend: {
        position: 'left',
        horizontalAlign: 'left',
        offsetX: -30,
        fontSize: '12px',
      },
      tooltip: {
        y: {
          formatter: (value) => `${value}`,
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          borderRadius: 4,
          columnWidth: '30%',
        },
      },
    },
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const mapEventKey = (key) => EVENT_MAPPINGS[key] || key;

  const fetchData = async () => {
    if (isRequestInProgress.current) return;
    isRequestInProgress.current = true;
    setLoading(true);
    setError(null);

    const username = AuthService.getUsername();
    const { companyName } = AuthService.getUserDetails();

    const params = {
      companyname: companyName,
      userid: username,
    };

    try {
      const response = await axios.get(`${apiUrl}/HolidayAnalysis/CompareHolidayDataWithPreviousYear`, { params });
      const holidayData = response.data.currentYearHolidayData;

      const dates = Array.from(new Set(holidayData.map((entry) => moment(entry.date).format('YYYY-MM-DD'))));
      const labeledDates = dates.map((date) => holidayMap[date] || date);

      // Get True Events from Local Storage
      const TrueEvents = JSON.parse(localStorage.getItem('TrueEvents')) || [];
      const activeEvents = Object.keys(TrueEvents[0] || {}).filter((key) => TrueEvents[0][key]);

      const eventKeys = Object.keys(holidayData[0]).filter((key) => key.startsWith('bit'));

      const series = eventKeys
  .filter((key) => activeEvents.includes(mapEventKey(key))) // Filter based on TrueEvents
  .map((eventKey) => {
    const readableName = mapEventKey(eventKey)
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/bit\d+\s*/, '') // Remove 'bit' prefix and numbers
      .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word

    return {
      name: readableName, // Use the formatted event name
      data: dates.map((date) =>
        holidayData
          .filter((entry) => moment(entry.date).format('YYYY-MM-DD') === date)
          .reduce((acc, entry) => acc + (entry[eventKey] || 0), 0)
      ),
    };
  });


      setChartData({
        series,
        options: {
          ...chartData.options,
          xaxis: {
            categories: labeledDates,
          },
        },
      });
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

  return (
    <Card style={{ margin: '20px', padding: '20px', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <Typography
          variant="h5"
          component="div"
          style={{ textAlign: 'center', marginBottom: '20px', color: '#3e95cd', fontSize: 18 }}
        >
          National Holiday Footfall Comparison
        </Typography>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <PulseLoader color="#3e95cd" loading={loading} size={15} />
          </div>
        ) : error ? (
          <Typography align="center" style={{ color: 'red' }}>
            {error}
          </Typography>
        ) : (
          <ApexCharts options={chartData.options} series={chartData.series} type="bar" height={300} />
        )}
      </CardContent>
    </Card>
  );
};

export default NationalHolidayComparison;
