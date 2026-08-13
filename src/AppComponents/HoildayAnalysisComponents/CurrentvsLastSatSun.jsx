import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import axios from 'axios';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';
import { Card, CardContent, Typography } from '@mui/material';

const apiUrl = import.meta.env.VITE_API_URL;

const WeekendComparison = () => {
  const [chartData, setChartData] = useState({ series: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const username = AuthService.getUsername();
      const { companyName } = AuthService.getUserDetails();

      const params = {
        companyname: companyName,
        userid: username,
      };

      const response = await axios.get(`${apiUrl}/HolidayAnalysis/CompareWeekendData`, { params });
      const currentWeekendData = response.data.currentWeekendData || [];
      const previousWeekendData = response.data.previousWeekendData || [];

      const processedData = processWeekendData(currentWeekendData, previousWeekendData);
      setChartData(processedData);
    } catch (error) {
      console.error('Error fetching current weekend data', error);
      setError('Error fetching data. Please try again later');
    } finally {
      setLoading(false);
    }
  };

  const processWeekendData = (currentData, previousData) => {
    const events = [
        'bit0PcSensorObstructedSum',
        'bit1PcOutsideSum',
        'bit2PcInsideSum',
        'bit3TagTooCloseSum',
        'bit4AlarmAmWrongwaySum',
        'bit5AlarmAmCriteriaAOrBSum',
        'bit6ThresholdExceededBb1TopSum',
        'bit7ThresholdExceededBb1BotSum',
        'bit8ThresholdExceededBb2TopSum',
        'bit9ThresholdExceededBb2BotSum',
        'bit10ThresholdExceededDdAxisXSum',
        'bit11ThresholdExceededDdAxisYSum',
        'bit12ThresholdExceededDdAxisZSum',
        'bit13ThresholdExceededAccelerometerAxisXSum',
        'bit14ThresholdExceededAccelerometerAxisYSum',
        'bit15ThresholdExceededAccelerometerAxisZSum',
        'bit16AlarmJammerSum',
        'bit17AlarmAmOutCounterIncrementedSum',
        'bit18AlarmAmInCounterIncrementedSum',
        'bit19AlarmAmWrongwayCounterIncrementedSum',
        'bit20AlarmBb1OutCounterIncrementedSum',
        'bit21AlarmBb1InCounterIncrementedSum',
        'bit22AlarmBb1WrongwayCounterIncrementedSum',
        'bit23AlarmBb2OutCounterIncrementedSum',
        'bit24AlarmBb2InCounterIncrementedSum',
        'bit25AlarmBb2WrongwayCounterIncrementedSum',
        'bit26AlarmDdOutCounterIncrementedSum',
        'bit27AlarmDdInCounterIncrementedSum',
        'bit28AlarmDdWrongwayCounterIncrementedSum',
        'bit29ExternalAlarmCount',
        'bit30HwErrorCount',
        'bit31IdCollisionCount',
    ];

    // Mapping of event summary names to boolean event names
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
        "bit28AlarmDdWrongwayCounterIncrementedSum": "bit28_alarm_DD_wrongway_counter_incremented",
        "bit29ExternalAlarmCount": "bit29_external_alarm",
        "bit30HwErrorCount": "bit30_HW_error",
        "bit31IdCollisionCount": "bit31_ID_collision"
    };

    const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents"));
    const AllEvents = Object.entries(TrueEvents[0])
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

    // Filter events to include only those present in TrueEvents
    const filteredEvents = events.filter(event => 
        AllEvents.includes(eventMapping[event])
    );

    // Helper function to aggregate data for a specific day
    const getAggregatedDataForDay = (data, dayOfWeek) => {
        return filteredEvents.map(event => ({
            name: event.replace(/Sum$/, ''),
            data: [
                data
                    .filter(item => new Date(item.date).getDay() === dayOfWeek)
                    .reduce((sum, item) => sum + (item[event] || 0), 0)
            ]
        }));
    };

    const categories = ['Current Saturday', 'Current Sunday', 'Previous Saturday', 'Previous Sunday'];

    const currentSaturdayData = getAggregatedDataForDay(currentData, 6); // Saturday
    const currentSundayData = getAggregatedDataForDay(currentData, 0);   // Sunday
    const previousSaturdayData = getAggregatedDataForDay(previousData, 6);
    const previousSundayData = getAggregatedDataForDay(previousData, 0);

    // Create the series for the chart
    const series = filteredEvents.map((event, index) => ({
      name: eventMapping[event]
      .replace(/bit\d+_/g, '') 
          .replace(/_/g, ' ') // Replace underscores with spaces
          .replace(/([A-Z])/g, ' $1') // Add spaces before uppercase letters
          .trim()
          .replace(/\b\w/g, (char) => char.toUpperCase()), // Capitalize each word
      data: [
          currentSaturdayData[index].data[0],
          currentSundayData[index].data[0],
          previousSaturdayData[index].data[0],
          previousSundayData[index].data[0]
      ]
  }));

    return { series, categories };
};

  

  useEffect(() => {
    fetchData();
  }, []);

  const chartOptions = {
    chart: {
      type: 'bar',
      stacked: true,
      height: 450,
      toolbar: {
        show: true,
        tools: {
          download: true,
        },
        export: {
          csv: {
            filename: 'Footfall LastVSCurrentSatSunday', // Set the filename here
          },
        },
      },
    },
    plotOptions: {
      bar: {
        columnWidth: '30%', // Adjusts the width of the bars (reduce percentage for thinner bars)
      },
    },
    xaxis: {
      categories: chartData.categories,
      title: {
        text: 'Weekend Days',
        style: {
          fontSize: '14px',
          fontWeight: 'bold',
        },
      },
    },
    yaxis: {
      title: {
        text: 'Event Count',
        style: {
          fontSize: '14px',
          fontWeight: 'bold',
        },
      },
    },
    legend: {
      position: 'left',
      horizontalAlign: 'left',
      offsetX: -30,  // Shift legend to the left
      fontSize: '12px', // Reduce legend font size for compactness
    },
    tooltip: {
      y: {
        formatter: (val, { seriesIndex, w }) => {
          const eventName = w.config.series[seriesIndex].name;
          return `${eventName}: ${val}`;
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
  };
  

  return (
    <Card style={{ margin: '20px', padding: '20px', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <CardContent>
        <Typography variant="h5" component="div" style={{ textAlign: 'center', marginBottom: '20px', color: '#3e95cd', fontSize: 18 }}>
          Weekend Footfall Comparison by Event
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
          <Chart options={chartOptions} series={chartData.series} type="bar" height={350} />
        )}
      </CardContent>
    </Card>
  );
};

export default WeekendComparison;
