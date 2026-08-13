import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography, IconButton } from '@mui/material';
import ApexCharts from 'react-apexcharts';
import GetAppIcon from '@mui/icons-material/GetApp';

const WeeklyComparisonChart = ({ filteredData }) => {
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
            filename: 'Footfall Weekly Comparison', // Set the filename here
          },
        },
      },
    },
    xaxis: { categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'] },
    yaxis: { title: { text: 'Event Count' } },
    tooltip: { enabled: true },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -30,  // Shift legend to the left
      fontSize: '12px', // Reduce legend font size for compactness
    },
    plotOptions: {
      bar: { horizontal: false, borderRadius: 4, distributed: false },
    },
    colors: [
      '#FF6633', '#FFB399', '#FF33FF', '#FFFF99', '#00B3E6',
      '#E6B333', '#3366E6', '#999966', '#99FF99', '#B34D4D',
      '#80B300', '#809900', '#E6B3B3', '#6680B3', '#66991A',
      '#FF99E6', '#CCFF1A', '#FF1A66', '#E6331A', '#33FFCC',
      '#66994D', '#B366CC', '#4D8000', '#B33300', '#CC80CC',
      '#66664D', '#991AFF', '#E666FF', '#4DB3FF', '#1AB399'
    ],
  });

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const processWeeklyComparison = (weeklyComparison) => {
    const seriesData = {};

    // Aggregate data directly from the JSON response
    weeklyComparison.forEach((entry) => {
        const weekIndex = entry.week;

        Object.keys(entry).forEach((key) => {
            if (key !== 'week') { // Exclude the 'week' key itself
                const event = key.replace(/^currentYear|lastYear/, ''); // Strip prefix
                if (!seriesData[key]) seriesData[key] = Array(4).fill(0);
                seriesData[key][weekIndex] = entry[key] || 0;
            }
        });
    });


    const eventMapping = {
        "Outside": "bit1_pc_outside",
        "Inside": "bit2_pc_inside",
        "TagTooClose": "bit3_tag_too_close",
        "AlarmAmWrongway": "bit4_alarm_AM_wrongway",
        "AlarmAmCriteriaAOrB": "bit5_alarm_AM_criteria_A_or_B",
        "ThresholdExceededBb1Top": "bit6_threshold_exceeded_BB1_top",
        "ThresholdExceededBb1Bot": "bit7_threshold_exceeded_BB1_bot",
        "ThresholdExceededBb2Top": "bit8_threshold_exceeded_BB2_top",
        "ThresholdExceededBb2Bot": "bit9_threshold_exceeded_BB2_bot",
        "ThresholdExceededDdAxisX": "bit10_threshold_exceeded_DD_axis_X",
        "ThresholdExceededDdAxisY": "bit11_threshold_exceeded_DD_axis_Y",
        "ThresholdExceededDdAxisZ": "bit12_threshold_exceeded_DD_axis_Z",
        "ThresholdExceededAccelerometerAxisX": "bit13_threshold_exceeded_Accelerometer_axis_X",
        "ThresholdExceededAccelerometerAxisY": "bit14_threshold_exceeded_Accelerometer_axis_Y",
        "ThresholdExceededAccelerometerAxisZ": "bit15_threshold_exceeded_Accelerometer_axis_Z",
        "AlarmJammer": "bit16_alarm_Jammer",
        "AlarmAmOutCounterIncremented": "bit17_alarm_AM_out_counter_incremented",
        "AlarmAmInCounterIncremented": "bit18_alarm_AM_in_counter_incremented",
        "AlarmAmWrongwayCounterIncremented": "bit19_alarm_AM_wrongway_counter_incremented",
        "AlarmBb1OutCounterIncremented": "bit20_alarm_BB1_out_counter_incremented",
        "AlarmBb1InCounterIncremented": "bit21_alarm_BB1_in_counter_incremented",
        "AlarmBb1WrongwayCounterIncremented": "bit22_alarm_BB1_wrongway_counter_incremented",
        "AlarmBb2OutCounterIncremented": "bit23_alarm_BB2_out_counter_incremented",
        "AlarmBb2InCounterIncremented": "bit24_alarm_BB2_in_counter_incremented",
        "AlarmBb2WrongwayCounterIncremented": "bit25_alarm_BB2_wrongway_counter_incremented",
        "AlarmDdOutCounterIncremented": "bit26_alarm_DD_out_counter_incremented",
        "AlarmDdInCounterIncremented": "bit27_alarm_DD_in_counter_incremented",
        "AlarmDdWrongwayCounterIncremented": "bit28_alarm_DD_wrongway_counter_incremented",
        "ExternalAlarm": "bit29_external_alarm",
        "HwError": "bit30_HW_error",
        "IdCollision": "bit31_ID_collision"
    };

    const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents"));
    const AllEvents = Object.entries(TrueEvents[0])
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

    // Filter events to include only those present in TrueEvents after stripping prefix
    const filteredSeriesData = Object.keys(seriesData).reduce((acc, key) => {
        const event = key.replace(/^currentYear|lastYear/, ''); // Strip prefix
        if (AllEvents.includes(eventMapping[event])) {
            acc[key] = seriesData[key];
        }
        return acc;
    }, {});

    // Generate series using filteredSeriesData and applying eventMapping for readable names
    // Generate series using filteredSeriesData and applying eventMapping for readable names
const series = Object.keys(filteredSeriesData).map((key) => {
  const prefix = key.startsWith('currentYear') ? 'Current Year' : 'Last Year';
  const event = key.replace(/^currentYear|lastYear/, ''); // Strip prefix
  return {
    name: `${prefix} - ${eventMapping[event]
      .replace(/bit\d+_/g, '') 
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase())}`, // Capitalize each word
    data: filteredSeriesData[key],
  };
});


   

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
      const response = await axios.get(`${apiUrl}/ClientCompAnalysis/ComparativeAnalysisChart-Monthly`, { params });
      const weeklyComparison = response.data.weeklyComparison;

      if (weeklyComparison.length > 0) {
        processWeeklyComparison(weeklyComparison);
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
    const headers = ['Week', ...chartData.map((dataset) => dataset.name)];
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
    a.setAttribute('download', 'weekly_comparison.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Card style={{ margin: '20px', padding: '20px', background: '#f9f9f9', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" component="div" style={{ color: '#3e95cd', fontSize: 18, flexGrow: 1, textAlign: 'center' }}>
            Weekly Comparison - Current vs Last Year
          </Typography>
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <PulseLoader color="#3e95cd" loading={loading} size={15} />
          </div>
        ) : error ? (
          <Typography align="center" style={{ color: 'red' }}>
            {error}
          </Typography>
        ) : (
          <ApexCharts options={chartOptions} series={chartData} type="bar" height={350} />
        )}
      </CardContent>
    </Card>
  );
};

export default WeeklyComparisonChart;
