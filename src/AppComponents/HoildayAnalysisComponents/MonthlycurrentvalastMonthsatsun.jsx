import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { Card, CardContent, Typography } from '@mui/material';
import axios from 'axios';
import moment from 'moment';
import AuthService from '../AuthService';
import { EVENT_MAPPINGS } from '../../AppComponents/eventMappings'; // Import event mappings

const MonthWeekendComparison = ({ filteredData }) => {
  const [chartData, setChartData] = useState([]);
  const [chartOptions, setChartOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;

  const mapEventKey = (key) => EVENT_MAPPINGS[key] || key;

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    const username = AuthService.getUsername();
    const { companyName } = AuthService.getUserDetails();

    try {
      const params = { companyname: companyName, userid: username };
      const response = await axios.get(
        `${apiUrl}/HolidayAnalysis/CompareWeekendDataWithPreviousMonth`,
        { params }
      );
      const { currentWeekendData, previousMonthWeekendData } = response.data;

      if (!currentWeekendData || !previousMonthWeekendData) {
        throw new Error('Invalid data received from API');
      }

      // Fetch True Events from Local Storage
      const TrueEvents = JSON.parse(localStorage.getItem('TrueEvents')) || [];
      const activeEvents = Object.keys(TrueEvents[0] || {}).filter(
        (key) => TrueEvents[0][key]
      );

      const aggregateWeekendData = (data, labelPrefix) => {
        return data.reduce((acc, entry) => {
          const month = moment(entry.date).format('MMMM');
          const weekendNumber = moment(entry.date).week() % 2 === 0 ? 'Weekend 1' : 'Weekend 2';
          const monthWeekend = `${month} - ${weekendNumber}`;
      
          Object.keys(entry).forEach((key) => {
            if (key.startsWith('bit') && entry[key] > 0) {
              const mappedKey = EVENT_MAPPINGS[key] || key;
      
              // Check against TrueEvents after mapping
              if (activeEvents.includes(mappedKey)) {
                const formattedKey = mappedKey
                  .replace(/_/g, ' ') // Replace underscores with spaces
                  .replace(/bit\d+\s*/, '') // Remove 'bit' prefix and numbers
                  .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
                  .trim()
                  .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word
      
                const eventLabel = `${labelPrefix} - ${formattedKey}`;
      
                if (!acc[eventLabel]) acc[eventLabel] = { name: eventLabel, data: [] };
                const monthWeekendIndex = acc[eventLabel].data.findIndex((d) => d.x === monthWeekend);
      
                if (monthWeekendIndex === -1) {
                  acc[eventLabel].data.push({ x: monthWeekend, y: entry[key] });
                } else {
                  acc[eventLabel].data[monthWeekendIndex].y += entry[key];
                }
              }
            }
          });
      
          return acc;
        }, {});
      };
      

      const currentData = aggregateWeekendData(currentWeekendData, 'Current Month');
      const previousData = aggregateWeekendData(previousMonthWeekendData, 'Previous Month');

      const combinedSeries = [...Object.values(currentData), ...Object.values(previousData)];

      setChartData(combinedSeries);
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
                filename: 'Footfall CurrentMonthvsLastMonth SatSunday', // Set the filename here
              },
            },
          },
        },
        xaxis: {
          categories: Array.from(new Set(combinedSeries.flatMap((s) => s.data.map((d) => d.x)))),
          title: { text: 'Weekends', style: { fontSize: '14px', fontWeight: 'bold' } },
        },
        yaxis: {
          title: { text: 'Event Count', style: { fontSize: '14px', fontWeight: 'bold' } },
        },
        legend: {
          position: 'left',
          horizontalAlign: 'left',
          offsetX: -30,
          fontSize: '12px',
        },
        plotOptions: {
          bar: { horizontal: false, dataLabels: { position: 'top' } },
        },
        fill: { opacity: 1 },
        colors: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'], // Customize colors as needed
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
  }, [filteredData]);

  return (
    <Card
      style={{
        margin: '20px',
        padding: '20px',
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
      }}
    >
      <CardContent>
        <Typography
          variant="h5"
          component="div"
          style={{
            textAlign: 'center',
            marginBottom: '20px',
            color: '#3e95cd',
            fontSize: 18,
          }}
        >
          Current Month vs Last Month
        </Typography>
        {loading ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '200px',
            }}
          >
            Loading, please wait...
          </div>
        ) : error ? (
          <Typography align="center" style={{ color: 'red' }}>
            {error}
          </Typography>
        ) : (
          <Chart options={chartOptions} series={chartData} type="bar" height={350} />
        )}
      </CardContent>
    </Card>
  );
};

export default MonthWeekendComparison;
