import React, { useEffect, useState, useRef, useMemo } from 'react';
import axios from 'axios';
import ApexCharts from 'react-apexcharts';
import { PulseLoader } from 'react-spinners';
import AuthService from '../AuthService';

const FootfallCurrentMonthVsLastMonth = ({ filteredData }) => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);

  const mapEventKey = (key) => {
    const mapping = {
      bit0_pc_sensor_obstructed: 'bit0PcSensorObstructed',
      bit1_pc_outside: 'bit1PcOutside',
      bit2_pc_inside: 'bit2PcInside',
      bit3_tag_too_close: 'bit3TagTooClose',
      bit4_alarm_AM_wrongway: 'bit4AlarmAmWrongway',
      bit5_alarm_AM_criteria_A_or_B: 'bit5AlarmAmCriteriaAOrB',
      bit6_threshold_exceeded_BB1_top: 'bit6ThresholdExceededBb1Top',
      bit7_threshold_exceeded_BB1_bot: 'bit7ThresholdExceededBb1Bot',
      bit8_threshold_exceeded_BB2_top: 'bit8ThresholdExceededBb2Top',
      bit9_threshold_exceeded_BB2_bot: 'bit9ThresholdExceededBb2Bot',
      bit10_threshold_exceeded_DD_axis_X: 'bit10ThresholdExceededDdAxisX',
      bit11_threshold_exceeded_DD_axis_Y: 'bit11ThresholdExceededDdAxisY',
      bit12_threshold_exceeded_DD_axis_Z: 'bit12ThresholdExceededDdAxisZ',
      bit13_threshold_exceeded_Accelerometer_axis_X: 'bit13ThresholdExceededAccelerometerAxisX',
      bit14_threshold_exceeded_Accelerometer_axis_Y: 'bit14ThresholdExceededAccelerometerAxisY',
      bit15_threshold_exceeded_Accelerometer_axis_Z: 'bit15ThresholdExceededAccelerometerAxisZ',
      bit16_alarm_Jammer: 'bit16AlarmJammer',
      bit17_alarm_AM_out_counter_incremented: 'bit17AlarmAmOutCounterIncremented',
      bit18_alarm_AM_in_counter_incremented: 'bit18AlarmAmInCounterIncremented',
      bit19_alarm_AM_wrongway_counter_incremented: 'bit19AlarmAmWrongwayCounterIncremented',
      bit20_alarm_BB1_out_counter_incremented: 'bit20AlarmBb1OutCounterIncremented',
      bit21_alarm_BB1_in_counter_incremented: 'bit21AlarmBb1InCounterIncremented',
      bit22_alarm_BB1_wrongway_counter_incremented: 'bit22AlarmBb1WrongwayCounterIncremented',
      bit23_alarm_BB2_out_counter_incremented: 'bit23AlarmBb2OutCounterIncremented',
      bit24_alarm_BB2_in_counter_incremented: 'bit24AlarmBb2InCounterIncremented',
      bit25_alarm_BB2_wrongway_counter_incremented: 'bit25AlarmBb2WrongwayCounterIncremented',
      bit26_alarm_DD_out_counter_incremented: 'bit26AlarmDdOutCounterIncremented',
      bit27_alarm_DD_in_counter_incremented: 'bit27AlarmDdInCounterIncremented',
      bit28_alarm_DD_wrongway_counter_incremented: 'bit28AlarmDdWrongwayCounterIncremented',
      bit29_external_alarm: 'bit29ExternalAlarm',
      bit30_hw_error: 'bit30HwError',
      bit31_id_collision: 'bit31IdCollision',
      bit0_bb1_detected_trolley: 'bit0Bb1DetectedTrolley',
      bit1_bb2_detected_trolley: 'bit1Bb2DetectedTrolley',
    };
    return mapping[key] || null; // Return mapped key or null if not found
  };

  const fetchEvents = async (companyName) => {
    try {
      const response = await axios.get(`${apiUrl}/DashboardClient/GetEventsForClient`, {
        params: { companyName },
      });
      if (!response.data || !response.data[0]) {
        console.warn('No events data returned');
        return [];
      }
      const trueEvents = Object.keys(response.data[0])
        .filter((key) => key.startsWith('bit') && response.data[0][key] === true)
        .map((key) => mapEventKey(key))
        .filter((event) => event !== null);
      return trueEvents;
    } catch (err) {
      console.error('Error fetching events: ', err);
      return [];
    }
  };

  const groupDataByWeek = (data, trueEvents) => {
    const weeks = data.map((week) => week.weekStart);

    const eventsByWeek = weeks.map(() => {
      const weekData = {};
      trueEvents.forEach((key) => {
        weekData[key] = 0;
      });
      return weekData;
    });

    data.forEach((week, weekIndex) => {
      week.events.forEach((sensorEvent) => {
        trueEvents.forEach((key) => {
          const eventCountKey = `${key}Sum`;
          if (sensorEvent[eventCountKey] !== undefined) {
            eventsByWeek[weekIndex][key] += sensorEvent[eventCountKey];
          }
        });
      });
    });

    return eventsByWeek;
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
      const trueEvents = await fetchEvents(companyName);

      if (!trueEvents || trueEvents.length === 0) {
        setLoading(false);
        return;
      }

      const response = await axios.get(`${apiUrl}/ClientRTDCharts/RealTimeChart-CurrentMonthVsLastMonth`, { params });
      const lastMonthData = response.data.lastMonthEvents || [];
      const currentMonthData = response.data.currentMonthEvents || [];

      const eventsByWeekLastMonth = groupDataByWeek(lastMonthData, trueEvents);
      const eventsByWeekCurrentMonth = groupDataByWeek(currentMonthData, trueEvents);

      const series = trueEvents.flatMap((eventKey) => {
        // Remove 'bit' + digits and format the event name
        const formattedEventName = eventKey
          .replace(/bit\d+/, '') // Remove 'bit' and digits
          .replace(/_/g, ' ') // Replace underscores with spaces
          .replace(/([A-Z])/g, ' $1') // Add space before uppercase letters
          .trim()
          .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word
      
        return [
          {
            name: `${formattedEventName} - Last Month`, // Format the series name
            data: eventsByWeekLastMonth.map((weekData) => weekData[eventKey] || 0),
            stack: 'LastMonth',
          },
          {
            name: `${formattedEventName} - Current Month`, // Format the series name
            data: eventsByWeekCurrentMonth.map((weekData) => weekData[eventKey] || 0),
            stack: 'CurrentMonth',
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

  const chartOptions = useMemo(() => ({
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
            filename: 'Footfall LastMonth VS currentMonth', // Set the filename here
          },
        },
      },
    },
    xaxis: {
      categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
      title: { text: 'Weeks of the Month' },
    },
    yaxis: { title: { text: 'Event Count' } },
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
      custom: function({ series, seriesIndex, dataPointIndex, w }) {
        return `<div class="arrow_box" style="font-size: 12px;">
          <span>${w.config.series[seriesIndex].name}: ${series[seriesIndex][dataPointIndex]}</span>
        </div>`;
      },
    },
    colors: ['#2193b0', '#6dd5ed', '#f7dc6f', '#8bc34a', 'black', '#9c27b0'],
  }), []);

  return (
    <div style={{ maxWidth: '1030px', margin: '0 auto', padding: '20px', background: '#f9f9f9', borderRadius: '8px', boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)' }}>
      <h3 style={{ textAlign: 'center', color: '#1f77b4', marginBottom: '20px', fontSize: 18 }}>
        Last Month vs Current Month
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

export default FootfallCurrentMonthVsLastMonth;
