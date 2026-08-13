import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography } from '@mui/material';
import ApexCharts from 'react-apexcharts';
import moment from 'moment';

const FootfallHourly = ({ filteredData }) => {
  const [chartOptions] = useState({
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
            filename: 'Footfall Hourly Data',
          },
        },
      },
    },
    stroke: {
      width: 2,
      curve: 'straight',
    },
    xaxis: {
      categories: Array.from({ length: 24 }, (_, i) => moment({ hour: i }).format('HH:mm')),
      title: {
        text: 'Hour of Day',
      },
    },
    yaxis: {
      title: { text: 'Event Count' },
    },
    tooltip: {
      enabled: true,
      custom: ({ series, seriesIndex, dataPointIndex, w }) => (
        `<div style="font-size: 12px;">${w.config.series[seriesIndex].name}: ${series[seriesIndex][dataPointIndex]}</div>`
      ),
    },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -30,
      fontSize: '12px',
    },
    colors: ['#2193b0', '#6dd5ed', '#f7dc6f', '#8bc34a', '#e91e63', '#9c27b0', '#ff9800'],
  });

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    const username = AuthService.getUsername();
    const { companyName } = AuthService.getUserDetails();

    try {
      const params = {
        companyname: companyName,
        userid: username,
        Region: filteredData?.selectedRegions?.join(',') || null,
        State: filteredData?.selectedStates?.join(',') || null,
        City: filteredData?.selectedCities?.join(',') || null,
        Store: filteredData?.selectedStores?.join(',') || null,
        DeviceIDs: filteredData?.selectedDevices?.join(',') || null,
      };

      const response = await axios.get(`${apiUrl}/ClientRTDCharts/RealTimeChart-Hourly`, { params });
      if (response && response.data && response.data.sensorEvents) {
        const hourlyData = response.data.sensorEvents;


        const eventsByHour = Array.from({ length: 24 }, () => ({}));


        hourlyData.forEach((event) => {
          const hour = event.hour;
          Object.keys(event).forEach((key) => {
            if (key.startsWith('bit') && key.endsWith('Sum')) {
              eventsByHour[hour][key] = (eventsByHour[hour][key] || 0) + event[key];
            }
          });
        });


        const eventTypes = Object.keys(eventsByHour.find(hourData => Object.keys(hourData).length > 0) || {});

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

            const series = eventTypes
  .filter(eventType => AllEvents.includes(eventMapping[eventType] || eventType))
  .map((eventType, index) => {
    const transformedEventType = eventType.replace(/bit\d+/, ''); // Remove 'bit' + digits
    const mappedEvent = eventMapping[eventType.replace(/bit\d+/, '')] || transformedEventType; // Use mapped name or fallback

    const formattedEventName = mappedEvent
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word

    return {
      name: formattedEventName, // Use the formatted name for the chart legend
      data: eventsByHour.map((hourData) => hourData[eventType] || 0), // Populate data
      color: chartOptions.colors[index % chartOptions.colors.length], // Assign colors dynamically
    };
  });

          



        setChartData(series);
      } else {
        setError('No data available for display.');
      }
    } catch (error) {
      console.error('Error fetching footfall data:', error);
      setError('Error fetching data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchData();
  }, [filteredData]);

  return (
    <Card style={{ margin: '0px', padding: '0px', background: '#f9f9f9', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <h3 style={{ textAlign: 'center', color: '#1f77b4', marginBottom: '20px', fontSize: 18 }}>
            Footfall - Hourly
          </h3>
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
          <ApexCharts options={chartOptions} series={chartData} type="line" height={350} />
        )}
      </CardContent>
    </Card>
  );
};

export default FootfallHourly;
