import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import ApexCharts from 'react-apexcharts';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';

const FootfallCurrentYearVsLastYear = ({ filteredData }) => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const aggregateEventsByMonth = (data) => {
    const months = Array(12).fill(null).map(() => ({})); // Initialize 12 months

    data.forEach((monthData) => {
      const monthIndex = new Date(monthData.monthStart).getMonth();

      if (Array.isArray(monthData.events)) {
        monthData.events.forEach((event) => {
          Object.keys(event).forEach((key) => {
            if (key.endsWith('Sum') || key.endsWith('Count')) {
              if (!months[monthIndex][key]) {
                months[monthIndex][key] = 0;
              }
              months[monthIndex][key] += event[key];
            }
          });
        });
      }
    });

    return months;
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
        const response = await axios.get(`${apiUrl}/ClientRTDCharts/RealTimeChart-CurrentYearVsLastYear`, { params });
        const lastYearData = response.data.lastYearEvents || [];
        const currentYearData = response.data.currentYearEvents || [];

        const eventsByMonthLastYear = aggregateEventsByMonth(lastYearData);
        const eventsByMonthCurrentYear = aggregateEventsByMonth(currentYearData);

       

        const eventMapping = {
          "bit0PcSensorObstructedSum": "bit0_pc_sensor_obstructed",
          "bit1PcOutsideSum": "bit1_pc_outside",
          "bit2PcInsideSum": "bit2_pc_inside",
          "bit3TagTooCloseSum": "bit3_tag_too_close",
          "bit4AlarmAmWrongwaySum": "bit4_alarm_AM_wrongway",
          "bit5AlarmAmCriteriaAOrBSum": "bit5_alarm_AM_criteria_A_or_B",
          "bit6ThresholdExceededBb1TopSum": "bit6_threshold_exceeded_BB1_top",
          "bit7ThresholdExceededBb1BotSum": "bit7_threshold_exceeded_BB1_bot",
          "bit8ThresholdExceededBb2TopSum": "bit8_threshold_exceeded_BB2_top",
          "bit9ThresholdExceededBb2BotSum": "bit9_threshold_exceeded_BB2_bot",
          "bit10ThresholdExceededDdAxisXSum": "bit10_threshold_exceeded_DD_axis_X",
          "bit11ThresholdExceededDdAxisYSum": "bit11_threshold_exceeded_DD_axis_Y",
          "bit12ThresholdExceededDdAxisZSum": "bit12_threshold_exceeded_DD_axis_Z",
          "bit13ThresholdExceededAccelerometerAxisXSum": "bit13_threshold_exceeded_Accelerometer_axis_X",
          "bit14ThresholdExceededAccelerometerAxisYSum": "bit14_threshold_exceeded_Accelerometer_axis_Y",
          "bit15ThresholdExceededAccelerometerAxisZSum": "bit15_threshold_exceeded_Accelerometer_axis_Z",
          "bit16AlarmJammerSum": "bit16_alarm_Jammer",
          "bit17AlarmAmOutCounterIncrementedSum": "bit17_alarm_AM_out_counter_incremented",
          "bit18AlarmAmInCounterIncrementedSum": "bit18_alarm_AM_in_counter_incremented",
          "bit19AlarmAmWrongwayCounterIncrementedSum": "bit19_alarm_AM_wrongway_counter_incremented",
          "bit20AlarmBb1OutCounterIncrementedSum": "bit20_alarm_BB1_out_counter_incremented",
          "bit21AlarmBb1InCounterIncrementedSum": "bit21_alarm_BB1_in_counter_incremented",
          "bit22AlarmBb1WrongwayCounterIncrementedSum": "bit22_alarm_BB1_wrongway_counter_incremented",
          "bit23AlarmBb2OutCounterIncrementedSum": "bit23_alarm_BB2_out_counter_incremented",
          "bit24AlarmBb2InCounterIncrementedSum": "bit24_alarm_BB2_in_counter_incremented",
          "bit25AlarmBb2WrongwayCounterIncrementedSum": "bit25_alarm_BB2_wrongway_counter_incremented",
          "bit26AlarmDdOutCounterIncrementedSum": "bit26_alarm_DD_out_counter_incremented",
          "bit27AlarmDdInCounterIncrementedSum": "bit27_alarm_DD_in_counter_incremented",
          "bit28AlarmDdWrongwayCounterIncrementedSum": "bit28_alarm_DD_wrongway_counter_incremented"
      };

        const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents"));
        const AllEvents = Object.entries(TrueEvents[0])
            .filter(([key, value]) => value === true)
            .map(([key]) => key);

        // Filter event keys based on AllEvents and eventMapping
        const eventKeys = Object.keys(eventMapping).filter(mappedKey =>
            AllEvents.includes(eventMapping[mappedKey])
        );

        const series = eventKeys.flatMap((eventKey) => {
          // Remove 'bit' + digits and format the event name
          const transformedEventKey = eventKey.replace(/bit\d+/, ''); // Remove 'bit' and digits
          const mappedEvent = eventMapping[eventKey.replace(/bit\d+/, '')] || transformedEventKey; // Use mapped name or fallback
          const formattedEventName = mappedEvent
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word
        
          return [
            {
              name: `${formattedEventName} - Last Year`, // Format the series name
              data: eventsByMonthLastYear.map((monthData) => monthData[eventKey] || 0),
              stack: 'LastYear',
            },
            {
              name: `${formattedEventName} - This Year`, // Format the series name
              data: eventsByMonthCurrentYear.map((monthData) => monthData[eventKey] || 0),
              stack: 'ThisYear',
            },
          ];
        });
        

        setChartData(series);
    } catch (error) {
        console.error('Error fetching footfall data', error);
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
      zoom: { enabled: false },
      toolbar: {
        show: true,
        tools: {
          download: true,
        },
        export: {
          csv: {
            filename: 'Footfall LastYear VS CurrentYear', 
          },
        },
      },
    },
    xaxis: {
      categories: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      title: { text: 'Months of the Year' },
    },
    yaxis: {
      title: { text: 'Event Count' },
    },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -30,  // Shift legend to the left
      fontSize: '12px', // Reduce legend font size for compactness
    },
    stroke: { width: 1 },
    markers: { size: 4 },
    tooltip: {
      enabled: true,
      shared: true,
      intersect: false,
      custom: ({ series, seriesIndex, dataPointIndex, w }) =>
        `<div class="arrow_box" style="font-size: 12px;">
          <span>${w.config.series[seriesIndex].name}: ${series[seriesIndex][dataPointIndex]}</span>
        </div>`,
    },
    colors: [
      '#2193b0', '#6dd5ed', '#f7dc6f', '#8bc34a', 'black', '#9c27b0', '#ff9800', '#4CAF50',
      '#03A9F4', '#FFC107', '#795548', '#9E9E9E', '#F44336', '#FF69B4', '#4CAF50', '#FF9800',
      '#8BC34A', '#1A237E', '#B71C1C', '#33691E', '#FFA07A', '#C51162', '#8B9467', '#4B5154',
      '#FFC400', '#8E44AD', '#2ECC71', '#F1C40F',
    ],
  };

  return (
    <div style={{ maxWidth: '1030px', margin: '0 auto', padding: '20px', background: '#f9f9f9', borderRadius: '8px', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <h3 style={{ textAlign: 'center', color: '#1f77b4', marginBottom: '20px', fontSize: 18 }}>
        Last Year vs Current Year
      </h3>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <PulseLoader color="#1f77b4" loading={loading} size={15} />
        </div>
      ) : error ? (
        <div style={{ textAlign: 'center', color: 'red' }}>
          {error}
        </div>
      ) : (
        <ApexCharts options={chartOptions} series={chartData} type="line" height={350} />
      )}
    </div>
  );
};

export default FootfallCurrentYearVsLastYear;
