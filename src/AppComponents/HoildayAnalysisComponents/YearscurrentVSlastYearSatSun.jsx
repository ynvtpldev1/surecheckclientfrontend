import React, { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Card, CardContent, Typography } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import AuthService from '../AuthService';
import { EVENT_MAPPINGS } from '../../AppComponents/eventMappings'; // Import event mappings

const YearlyWeekendEventComparison = () => {
  const [series, setSeries] = useState([]);
  const [chartOptions, setChartOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;

  const mapEventKey = (key) => EVENT_MAPPINGS[key] || key;

  const fetchData = async () => {
    try {
      const username = AuthService.getUsername();
      const { companyName } = AuthService.getUserDetails();

      const response = await axios.get(`${apiUrl}/HolidayAnalysis/CompareWeekendDataWithPreviousYear`, {
        params: { companyname: companyName, userid: username },
      });

      const { currentWeekendData } = response.data;

      if (!currentWeekendData.length) {
        setLoading(false);
        return;
      }

      // Get True Events from Local Storage
      const TrueEvents = JSON.parse(localStorage.getItem('TrueEvents')) || [];
      const activeEvents = Object.entries(TrueEvents[0] || {})
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

      // Extract unique weekends
      const weekends = [...new Set(currentWeekendData.map(item => moment(item.date).format('YYYY-MM-DD')))];
      const eventsData = {};

      // Process data for each event, filtering by True Events
      currentWeekendData.forEach((entry) => {
        Object.keys(entry).forEach((key) => {
          const mappedKey = mapEventKey(key);

          if (key.startsWith('bit') && entry[key] > 0 && activeEvents.includes(mappedKey)) {
            if (!eventsData[mappedKey]) eventsData[mappedKey] = [];

            const dateLabel = moment(entry.date).format('YYYY-MM-DD');
            const weekendIndex = weekends.indexOf(dateLabel);

            if (eventsData[mappedKey][weekendIndex]) {
              eventsData[mappedKey][weekendIndex].y += entry[key];
            } else {
              eventsData[mappedKey][weekendIndex] = { x: dateLabel, y: entry[key] };
            }
          }
        });
      });

      const seriesData = Object.keys(eventsData).map((label) => {
        const formattedLabel = label
          .replace(/_/g, ' ') // Replace underscores with spaces
          .replace(/bit\d+\s*/, '') // Remove 'bit' prefix and numbers
          .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
          .trim()
          .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word
      
        return {
          name: formattedLabel, // Use the formatted event name
          data: eventsData[label].map((data, i) => data || { x: weekends[i], y: 0 }),
        };
      });
      
      // Set chart options
      setSeries(seriesData);
      setChartOptions({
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
                filename: 'Footfall Yearly Weekend Comparison',
              },
            },
          },
        },
        xaxis: {
          categories: weekends,
          title: { text: 'Weekends', style: { fontSize: '14px', fontWeight: 'bold' } },
        },
        yaxis: {
          title: { text: 'Event Count', style: { fontSize: '14px', fontWeight: 'bold' } },
        },
        plotOptions: {
          bar: { horizontal: false },
        },
        legend: {
          position: 'left',
          horizontalAlign: 'left',
          offsetX: -30,
          fontSize: '12px',
        },
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Could not fetch data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <Card style={{ margin: '20px', padding: '20px', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <Typography
          variant="h5"
          component="div"
          style={{ textAlign: 'center', marginBottom: '20px', color: '#3e95cd', fontSize: 18 }}
        >
          Yearly Weekend Comparison
        </Typography>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            Loading, please wait...
          </div>
        ) : error ? (
          <Typography align="center" style={{ color: 'red' }}>
            {error}
          </Typography>
        ) : (
          <ReactApexChart options={chartOptions} series={series} type="bar" height={400} />
        )}
      </CardContent>
    </Card>
  );
};

export default YearlyWeekendEventComparison;
