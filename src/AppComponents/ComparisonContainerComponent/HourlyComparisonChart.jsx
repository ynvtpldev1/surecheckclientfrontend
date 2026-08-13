import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import moment from 'moment';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography, IconButton } from '@mui/material';
import ApexCharts from 'react-apexcharts';
import GetAppIcon from '@mui/icons-material/GetApp';

const HourlyComparisonChart = ({ filteredData }) => {
  const [chartOptions, setChartOptions] = useState({
    chart: {
      type: 'bar',
      height: 350,
      stacked: true,
      Width:300,
      zoom: { enabled: false },toolbar: {
        show: true,
        tools: {
          download: true,
        },
        export: {
          csv: {
            filename: 'Footfall Hourly Comparison', // Set the filename here
          },
        },
      },
    },
    xaxis: { categories: Array.from({ length: 24 }, (_, i) => moment({ hour: i }).format('HH:mm')) },
    yaxis: { title: { text: 'Event Count' } },
    tooltip: {
      shared: true,
      intersect: false,
      custom: function ({ series, seriesIndex, dataPointIndex, w }) {
        // Filter out zero values in the tooltip
        const seriesData = w.config.series
          .map((s, i) => {
            const value = s.data[dataPointIndex];
            return value > 0 ? `<span>${s.name}: ${value}</span>` : null;
          })
          .filter((entry) => entry !== null)
          .join('<br>');
  
        return `<div class="arrow_box" style="font-size: 12px; padding: 5px;">
          ${seriesData || '<span>No data</span>'}
        </div>`;
      },
    },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -40,  // Shift legend to the left
      fontSize: '12px', // Reduce legend font size for compactness
    },
    plotOptions: {
      bar: { columnWidth: '60%' },
    },
  });
  

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const processHourlyComparison = (hourlyComparison) => {
    const currentYearSeries = {};
    const lastYearSeries = {};

    hourlyComparison.forEach((entry) => {
        const hour = entry.hour;

        Object.keys(entry).forEach((key) => {
            if (key.startsWith('currentYear')) {
                const event = key.replace('currentYear', '');
                if (!currentYearSeries[event]) currentYearSeries[event] = Array(24).fill(0);
                currentYearSeries[event][hour] = entry[key] || 0;
            } else if (key.startsWith('lastYear')) {
                const event = key.replace('lastYear', '');
                if (!lastYearSeries[event]) lastYearSeries[event] = Array(24).fill(0);
                lastYearSeries[event][hour] = entry[key] || 0;
            }
        });
    });

    const eventMapping = {
        "AlarmAmCriteriaAOrB": "bit5_alarm_AM_criteria_A_or_B",
        "AlarmAmInCounterIncremented": "bit18_alarm_AM_in_counter_incremented",
        "AlarmAmOutCounterIncremented": "bit17_alarm_AM_out_counter_incremented",
        "AlarmAmWrongway": "bit4_alarm_AM_wrongway",
        "AlarmAmWrongwayCounterIncremented": "bit19_alarm_AM_wrongway_counter_incremented",
        "AlarmBb1InCounterIncremented": "bit21_alarm_BB1_in_counter_incremented",
        "AlarmBb1OutCounterIncremented": "bit20_alarm_BB1_out_counter_incremented",
        "AlarmBb1WrongwayCounterIncremented": "bit22_alarm_BB1_wrongway_counter_incremented",
        "AlarmBb2InCounterIncremented": "bit24_alarm_BB2_in_counter_incremented",
        "AlarmBb2OutCounterIncremented": "bit23_alarm_BB2_out_counter_incremented",
        "AlarmBb2WrongwayCounterIncremented": "bit25_alarm_BB2_wrongway_counter_incremented",
        "AlarmDdInCounterIncremented": "bit27_alarm_DD_in_counter_incremented",
        "AlarmDdOutCounterIncremented": "bit26_alarm_DD_out_counter_incremented",
        "AlarmDdWrongwayCounterIncremented": "bit28_alarm_DD_wrongway_counter_incremented",
        "AlarmJammer": "bit16_alarm_Jammer",
        "ExternalAlarm": "bit29_external_alarm",
        "HwError": "bit30_HW_error",
        "IdCollision": "bit31_ID_collision",
        "Inside": "bit2_pc_inside",
        "Outside": "bit1_pc_outside",
        "TagTooClose": "bit3_tag_too_close",
        "ThresholdExceededAccelerometerAxisX": "bit13_threshold_exceeded_Accelerometer_axis_X",
        "ThresholdExceededAccelerometerAxisY": "bit14_threshold_exceeded_Accelerometer_axis_Y",
        "ThresholdExceededAccelerometerAxisZ": "bit15_threshold_exceeded_Accelerometer_axis_Z",
        "ThresholdExceededBb1Bot": "bit7_threshold_exceeded_BB1_bot",
        "ThresholdExceededBb1Top": "bit6_threshold_exceeded_BB1_top",
        "ThresholdExceededBb2Bot": "bit9_threshold_exceeded_BB2_bot",
        "ThresholdExceededBb2Top": "bit8_threshold_exceeded_BB2_top",
        "ThresholdExceededDdAxisX": "bit10_threshold_exceeded_DD_axis_X",
        "ThresholdExceededDdAxisY": "bit11_threshold_exceeded_DD_axis_Y",
        "ThresholdExceededDdAxisZ": "bit12_threshold_exceeded_DD_axis_Z"
    };

    const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents"));
    const AllEvents = Object.entries(TrueEvents[0])
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

    // Filter event keys to include only mapped events that are in TrueEvents
    const eventKeys = Object.keys(eventMapping).filter(mappedKey =>
        AllEvents.includes(eventMapping[mappedKey])
    );

    // Build the series using only the filtered eventKeys
const series = [
  ...eventKeys.map((event) => ({
    name: `Current Year - ${eventMapping[event]
      .replace(/bit\d+_/g, '') 
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase())}`, // Capitalize each word
    data: currentYearSeries[event] || Array(24).fill(0), // Default to an empty array if not present
  })),
  ...eventKeys.map((event) => ({
    name: `Last Year - ${eventMapping[event]
      .replace(/bit\d+_/g, '') 
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase())}`, // Capitalize each word
    data: lastYearSeries[event] || Array(24).fill(0),
  })),
];


    console.log("currentYearSeries", currentYearSeries);
    console.log("lastYearSeries", lastYearSeries);
    console.log("Series", series);

    setChartData(series);
};


  const fetchData = async () => {
    if (isRequestInProgress.current) return;

    isRequestInProgress.current = true;
    setLoading(true);
    setError(null);

    const { companyName } = AuthService.getUserDetails();
    const params = {
      companyname: companyName,
      userid: AuthService.getUsername(),
      Region: filteredData?.selectedRegions?.join(',') || null,
      State: filteredData?.selectedStates?.join(',') || null,
      City: filteredData?.selectedCities?.join(',') || null,
      Store: filteredData?.selectedStores?.join(',') || null,
      DeviceIDs: filteredData?.selectedDevices?.join(',') || null,
    };

    try {
      const response = await axios.get(`${apiUrl}/ClientCompAnalysis/ComparativeAnalysisChart-Hourly`, { params });
      const hourlyComparison = response.data.hourlyComparison;

      if (hourlyComparison.length > 0) {
        processHourlyComparison(hourlyComparison);
      } else {
        console.warn("No data returned.");
        setChartData([]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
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
    <Card style={{ margin: '20px', padding: '20px', background: '#f9f9f9', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" component="div" style={{ color: '#3e95cd', fontSize: 18, flexGrow: 1, textAlign: 'center' }}>
            Hourly Comparison - Current vs Last Year
          </Typography>
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <PulseLoader color="#3e95cd" loading={loading} size={15} />
          </div>
        ) : error ? (
          <Typography align="center" style={{ color: 'red' }}>{error}</Typography>
        ) : (
          <ApexCharts options={chartOptions} series={chartData} type="bar" height={350} />
        )}
      </CardContent>
    </Card>
  );
};

export default HourlyComparisonChart;
