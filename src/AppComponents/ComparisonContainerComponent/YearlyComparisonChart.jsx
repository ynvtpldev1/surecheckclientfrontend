import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography, IconButton } from '@mui/material';
import ApexCharts from 'react-apexcharts';
import GetAppIcon from '@mui/icons-material/GetApp';

const YearlyComparisonChart = ({ filteredData }) => {
  const [chartOptions, setChartOptions] = useState({
    chart: { type: 'bar', height: 350, stacked: true,toolbar: {
      show: true,
      tools: {
        download: true,
      },
      export: {
        csv: {
          filename: 'Footfall Yearly Comparison', // Set the filename here
        },
      },
    } },
    xaxis: { categories: [] },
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
        columnWidth: '50%', // Reduce this percentage to make bars thinner
      },
    },
  });
  

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  // Process yearly comparison data without mapping
  const processYearlyComparison = (yearlyComparison) => {
    const currentYearSeries = {};

    // Initialize series for each event key based on the data
    const rawEventKeys = Object.keys(yearlyComparison[0]).filter((key) => key !== 'year');

    rawEventKeys.forEach((eventKey) => {
        currentYearSeries[eventKey] = [];
    });

    yearlyComparison.forEach((entry) => {
        rawEventKeys.forEach((eventKey) => {
            if (entry[eventKey] !== undefined) {
                currentYearSeries[eventKey].push(entry[eventKey]);
            }
        });
    });

    console.log("yearlyComparison", yearlyComparison);
    console.log("currentYearSeries", currentYearSeries);

    const eventMapping = {
        "alarmAmCriteriaAOrB": "bit5_alarm_AM_criteria_A_or_B",
        "alarmAmInCounterIncremented": "bit18_alarm_AM_in_counter_incremented",
        "alarmAmOutCounterIncremented": "bit17_alarm_AM_out_counter_incremented",
        "alarmAmWrongway": "bit4_alarm_AM_wrongway",
        "alarmAmWrongwayCounterIncremented": "bit19_alarm_AM_wrongway_counter_incremented",
        "alarmBb1InCounterIncremented": "bit21_alarm_BB1_in_counter_incremented",
        "alarmBb1OutCounterIncremented": "bit20_alarm_BB1_out_counter_incremented",
        "alarmBb1WrongwayCounterIncremented": "bit22_alarm_BB1_wrongway_counter_incremented",
        "alarmBb2InCounterIncremented": "bit24_alarm_BB2_in_counter_incremented",
        "alarmBb2OutCounterIncremented": "bit23_alarm_BB2_out_counter_incremented",
        "alarmBb2WrongwayCounterIncremented": "bit25_alarm_BB2_wrongway_counter_incremented",
        "alarmDdInCounterIncremented": "bit27_alarm_DD_in_counter_incremented",
        "alarmDdOutCounterIncremented": "bit26_alarm_DD_out_counter_incremented",
        "alarmDdWrongwayCounterIncremented": "bit28_alarm_DD_wrongway_counter_incremented",
        "alarmJammer": "bit16_alarm_Jammer",
        "externalAlarm": "bit29_external_alarm",
        "hwError": "bit30_HW_error",
        "idCollision": "bit31_ID_collision",
        "inside": "bit2_pc_inside",
        "outside": "bit1_pc_outside",
        "tagTooClose": "bit3_tag_too_close",
        "thresholdExceededAccelerometerAxisX": "bit13_threshold_exceeded_Accelerometer_axis_X",
        "thresholdExceededAccelerometerAxisY": "bit14_threshold_exceeded_Accelerometer_axis_Y",
        "thresholdExceededAccelerometerAxisZ": "bit15_threshold_exceeded_Accelerometer_axis_Z",
        "thresholdExceededBb1Bot": "bit7_threshold_exceeded_BB1_bot",
        "thresholdExceededBb1Top": "bit6_threshold_exceeded_BB1_top",
        "thresholdExceededBb2Bot": "bit9_threshold_exceeded_BB2_bot",
        "thresholdExceededBb2Top": "bit8_threshold_exceeded_BB2_top",
        "thresholdExceededDdAxisX": "bit10_threshold_exceeded_DD_axis_X",
        "thresholdExceededDdAxisY": "bit11_threshold_exceeded_DD_axis_Y",
        "thresholdExceededDdAxisZ": "bit12_threshold_exceeded_DD_axis_Z"
    };

    const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents"));
    const AllEvents = Object.entries(TrueEvents[0])
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

    // Filter to include only relevant events mapped from TrueEvents
    const filteredEventKeys = rawEventKeys.filter(eventKey =>
        AllEvents.includes(eventMapping[eventKey])
    );

    // Build series data with readable names
    const series = filteredEventKeys.map((eventKey) => ({
      name: eventMapping[eventKey]
          .replace(/bit\d+_/g, '') // Remove 'bit' followed by digits and an underscore
          .replace(/_/g, ' ') // Replace underscores with spaces
          .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
          .trim()
          .replace(/\b\w/g, (char) => char.toUpperCase()), // Capitalize each word
      data: currentYearSeries[eventKey],
  }));
  


    setChartData(series);

    setChartOptions((prevOptions) => ({
        ...prevOptions,
        xaxis: {
            ...prevOptions.xaxis,
            categories: yearlyComparison.map((entry) => entry.year),
        },
    }));
};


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
      Region: filteredData?.selectedRegions?.join(',') || null,
      State: filteredData?.selectedStates?.join(',') || null,
      City: filteredData?.selectedCities?.join(',') || null,
      Store: filteredData?.selectedStores?.join(',') || null,
      DeviceIDs: filteredData?.selectedDevices?.join(',') || null,
    };

    try {
      const response = await axios.get(`${apiUrl}/ClientCompAnalysis/ComparativeAnalysisChart-Last5Yearly`, { params });
      const yearlyComparison = response.data.yearlyComparison;

      if (yearlyComparison && yearlyComparison.length > 0) {
        processYearlyComparison(yearlyComparison);
      } else {
        console.error('No valid data for chart rendering');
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
            Yearly Comparison - Current vs Last Year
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

export default YearlyComparisonChart;
