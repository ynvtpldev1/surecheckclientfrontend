import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import moment from 'moment';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography, IconButton } from '@mui/material';
import ApexCharts from 'react-apexcharts';
import GetAppIcon from '@mui/icons-material/GetApp';

const DailyComparisonChart = ({ filteredData }) => {
  const [chartOptions, setChartOptions] = useState({
    chart: {
      type: 'bar',
      height: 350,
      stacked: true,
      zoom: { enabled: false },
      toolbar: {
        show: true,
        tools: {
          download: true,
        },
        export: {
          csv: {
            filename: 'Footfall Daily Comparison', // Set the filename here
          },
        },
      },
    },
    xaxis: { categories: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
    yaxis: { title: { text: 'Event Count' } },
    tooltip: { enabled: true },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -30,  // Shift legend to the left
      fontSize: '12px', // Reduce legend font size for compactness
    },
    plotOptions: {
      bar: { 
        horizontal: false, 
        borderRadius: 4,
      },
    },
    colors: [
      '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2',
      '#7f7f7f', '#bcbd22', '#17becf', '#9edae5', '#ffbb78', '#98df8a', '#ff9896',
      '#c5b0d5', '#c49c94', '#f7b6d2', '#c7c7c7', '#dbdb8d', '#9edae5', '#8c564b',
      '#e377c2', '#7f7f7f', '#bcbd22', '#17becf', '#9edae5', '#ffbb78', '#98df8a',
      '#ff9896', '#c5b0d5', '#c49c94', '#f7b6d2', '#c7c7c7', '#dbdb8d'
    ], // Ensure enough colors for various event types
  });

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const processDailyComparison = (dailyComparison) => {
    const currentYearSeries = {};
    const lastYearSeries = {};

    dailyComparison.forEach((entry) => {
        const dayOfWeek = moment(entry.date).day();

        Object.keys(entry).forEach((key) => {
            if (key.startsWith('currentYear')) {
                const event = key.replace('currentYear', '');
                if (!currentYearSeries[event]) currentYearSeries[event] = Array(7).fill(0);
                currentYearSeries[event][dayOfWeek] = entry[key] || 0;
            } else if (key.startsWith('lastYear')) {
                const event = key.replace('lastYear', '');
                if (!lastYearSeries[event]) lastYearSeries[event] = Array(7).fill(0);
                lastYearSeries[event][dayOfWeek] = entry[key] || 0;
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

    const series = [
      ...eventKeys
        .filter((event) => currentYearSeries[event] && currentYearSeries[event].some((value) => value !== 0)) // Exclude all-zero data
        .map((event) => ({
          name: `Current Year - ${event
            .replace(/bit\d+_/g, '') 
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
            .trim()
            .replace(/\b\w/g, (char) => char.toUpperCase())}`, // Capitalize each word
          data: currentYearSeries[event],
        })),
      ...eventKeys
        .filter((event) => lastYearSeries[event] && lastYearSeries[event].some((value) => value !== 0)) // Exclude all-zero data
        .map((event) => ({
          name: `Last Year - ${event
            .replace(/bit\d+_/g, '') 
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
            .trim()
            .replace(/\b\w/g, (char) => char.toUpperCase())}`, // Capitalize each word
          data: lastYearSeries[event],
        })),
    ];
    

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
      const response = await axios.get(`${apiUrl}/ClientCompAnalysis/ComparativeAnalysisChart-Weekly`, { params });
      const dailyComparison = response.data.dailyComparison;

      if (dailyComparison.length > 0) {
        processDailyComparison(dailyComparison);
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

  const downloadCSV = () => {
    const csvRows = [];
    const headers = ['Day', ...chartData.map((dataset) => dataset.name)];
    csvRows.push(headers.join(','));

    chartOptions.xaxis.categories.forEach((label, index) => {
      const row = [label, ...chartData.map((dataset) => dataset.data[index])];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'daily_comparison.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Card style={{ margin: '20px', padding: '20px', background: '#f9f9f9', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" component="div" style={{ color: '#3e95cd', fontSize: 18, flexGrow: 1, textAlign: 'center' }}>
            Daily Comparison - Current vs Last Year
          </Typography>
          {/* <IconButton onClick={downloadCSV} style={{ color: '#3e95cd' }}>
            <GetAppIcon />
          </IconButton> */}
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

export default DailyComparisonChart;
