import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import AuthService from '../AuthService';
import { Typography, Paper, Grid, Box, FormControlLabel, Checkbox } from '@mui/material';
import { PulseLoader } from 'react-spinners';
import Chart from 'react-apexcharts';

const FootfallRealTimeCount = ({ filteredData }) => {
  const [footfallData, setFootfallData] = useState({ options: { chart: { type: 'bar' }, xaxis: { categories: [] } }, series: [] });
  const [alarmData, setAlarmData] = useState({ options: { chart: { type: 'bar' }, xaxis: { categories: [] } }, series: [] });
  const [storeMapping, setStoreMapping] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCurrentHour, setIsCurrentHour] = useState(false);
  const [isStoreMappingLoaded, setIsStoreMappingLoaded] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;
  const isRequestInProgress = useRef(false);
  const TrueEvents = localStorage.getItem("TrueEvents");

  const fetchStoreDetails = async () => {
    try {
      const { companyName, userLevel } = AuthService.getUserDetails();
      const response = await axios.get(`${apiUrl}/StoreMaster/GetStoreByCompanyName/${companyName}`)
      const storeMap = response.data.reduce((acc, store) => {
        acc[store.storeID] = store.storeName;
        return acc;
      }, {});
      setStoreMapping(storeMap);
      setIsStoreMappingLoaded(true);
    } catch (error) {
      console.error('Error fetching store details:', error);
      setError('Failed to load store details');
    }
  };

  useEffect(() => {
    fetchStoreDetails();
  }, []);

  useEffect(() => {
    if (isStoreMappingLoaded && filteredData) {
      fetchFootfallData();
      fetchAlarmData();
    }

    const interval = setInterval(() => {
      if (isStoreMappingLoaded && filteredData) {
        fetchFootfallData();
        fetchAlarmData();
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [isStoreMappingLoaded, filteredData, isCurrentHour]);

  const extractRelevantData = (data) => {
    if (!data) return {};
    const regions = data.selectedRegions ? data.selectedRegions.join(',') : '';
    const states = data.selectedStates ? data.selectedStates.join(',') : '';
    const cities = data.selectedCities ? data.selectedCities.join(',') : '';
    const stores = data.selectedStores ? data.selectedStores.join(',') : '';
    const deviceIDs = data.selectedDevices ? data.selectedDevices.join(',') : '';
    return { regions, states, cities, stores, deviceIDs };
  };

  const aggregateDataByLevel = (data, level, devices, type = 'footfall') => {
    const aggregationMap = {};
    data.forEach((item) => {
      const device = devices.find((d) => d.deviceId === item.sensorID);
      if (!device) return;
      let key = '';
      switch (level) {
        case 'countryHead': key = device.region; break;
        case 'regionalHead': key = device.state; break;
        case 'stateHead': key = device.city; break;
        case 'cityHead':
          key = `${device.city}-${device.locality}- ${storeMapping[device.storeID] || device.storeID}`;
          break;
        case 'storeHead':
          key = `${device.city}-${device.locality}-${storeMapping[device.storeID] || device.storeID}`;
          break;
        default: console.warn("Unknown user level:", level); break;
      }

      if (!key) return;

      if (!aggregationMap[key]) {
        aggregationMap[key] = { totalIn: 0, totalOut: 0, difference: 0 };
        if (type === 'alarm') {
          aggregationMap[key] = {
            totalBit4AlarmAmWrongwayCounterIncremented: 0,
            totalBit5AlarmAmCriteriaAOrBCounterIncremented: 0,
            totalBit17AlarmAmOutCounterIncremented: 0,
            totalBit18AlarmAmInCounterIncremented: 0,
            totalBit19AlarmAmWrongwayCounterIncremented: 0,
            totalBit20AlarmBb1OutCounterIncremented: 0,
            totalBit21AlarmBb1InCounterIncremented: 0,
            totalBit22AlarmBb1WrongwayCounterIncremented: 0,
            totalBit23AlarmBb2OutCounterIncremented: 0,
            totalBit24AlarmBb2InCounterIncremented: 0,
            totalBit25AlarmBb2WrongwayCounterIncremented: 0,
            totalBit26AlarmDdOutCounterIncremented: 0,
            totalBit27AlarmDdInCounterIncremented: 0,
            totalBit28AlarmDdWrongwayCounterIncremented: 0,
            totalBit29ExternalAlarm: 0,
            totalBit16AlarmJammer: 0,
          };
        }
      }

      if (type === 'footfall') {
        aggregationMap[key].totalIn += item.totalInCurrentDay || item.totalInCurrentHour || 0;
        aggregationMap[key].totalOut += item.totalOutCurrentDay || item.totalOutCurrentHour || 0;
        aggregationMap[key].difference += item.differenceCurrentDay || item.differenceCurrentHour || 0;
      } else if (type === 'alarm') {
        Object.keys(aggregationMap[key]).forEach((alarmKey) => {
          aggregationMap[key][alarmKey] += item[alarmKey] || 0;
        });
      }
    });
    return aggregationMap;
  };

  const fetchFootfallData = async () => {
    if (isRequestInProgress.current) return;
    isRequestInProgress.current = true;
    setLoading(true);
    setError(null);
    const username = AuthService.getUsername();
    const { companyName, userLevel } = AuthService.getUserDetails();
    try {
      const extractedData = extractRelevantData(filteredData);
      const params = {
        companyname: companyName,
        userid: username,
        Region: extractedData.regions,
        State: extractedData.states,
        City: extractedData.cities,
        Store: extractedData.stores,
        DeviceIDs: extractedData.deviceIDs,
      };
      const response = await axios.get(`${apiUrl}/DashboardClient/RealTimeCount`, { params });
      const dataKey = isCurrentHour ? 'currentHour' : 'currentDay';
      const currentData = response.data[dataKey] || [];

      const devices = response.data.devices || [];
      const aggregatedData = aggregateDataByLevel(currentData, userLevel, devices, 'footfall');
      const chartData = prepareChartData(aggregatedData);
      setFootfallData(chartData);
    } catch (error) {
      console.error('Error fetching footfall data', error);
      setError('Error fetching data. Please try again later.');
    } finally {
      setLoading(false);
      isRequestInProgress.current = false;
    }
  };

  const fetchAlarmData = async () => {
    const username = AuthService.getUsername();
    const { companyName, userLevel } = AuthService.getUserDetails();
    const extractedData = extractRelevantData(filteredData);
    const params = {
      companyname: companyName,
      userid: username,
      Region: extractedData.regions,
      State: extractedData.states,
      City: extractedData.cities,
      Store: extractedData.stores,
      DeviceIDs: extractedData.deviceIDs,
    };
    try {
      const response = await axios.get(`${apiUrl}/DashboardClient/RealTimeAlarmCount`, { params });
      const dataKey = isCurrentHour ? 'currentHour' : 'currentDay';
      const currentData = response.data[dataKey] || [];
      const devices = response.data.devices || [];
      const alarmAggregatedData = aggregateDataByLevel(currentData, userLevel, devices, 'alarm');
      const chartData = prepareAlarmChartData(alarmAggregatedData);
      setAlarmData(chartData);
    } catch (error) {
      console.error('Error fetching alarm data', error);
      setError(`Error: ${error.message}`);
    }
  };

  const prepareChartData = (aggregatedData) => {
    const labels = Object.keys(aggregatedData);
    const totalInData = labels.map((key) => aggregatedData[key]?.totalIn || 0);
    const totalOutData = labels.map((key) => aggregatedData[key]?.totalOut || 0);
    const differenceData = labels.map((key) => aggregatedData[key]?.difference || 0);
    return {
      options: {
        chart: {
          type: 'bar', stacked: true, toolbar: {
            show: true,
            tools: {
              download: true,
            },
            export: {
              csv: {
                filename: "RealTimeFootfallCount", // Use title for filename
              },
            },
          },
        },
        xaxis: { categories: labels },
        legend: { position: 'left', horizontalAlign: 'left' },
      },
      series: [
        { name: 'Total In', data: totalInData, color: '#3e95cd' },
        { name: 'Total Out', data: totalOutData, color: '#8e5ea2' },
        { name: 'Difference', data: differenceData, color: '#3cba9f' },
      ],
    };
  };

  const prepareAlarmChartData = (aggregatedData) => {
    const eventMapping = {
      "bit4_alarm_AM_wrongway": "totalBit4AlarmAmWrongwayCounterIncremented",
      "bit5_alarm_AM_criteria_A_or_B": "totalBit5AlarmAmCriteriaAOrBCounterIncremented",
      "bit16_alarm_Jammer": "totalBit16AlarmJammer",
      "bit17_alarm_AM_out_counter_incremented": "totalBit17AlarmAmOutCounterIncremented",
      "bit18_alarm_AM_in_counter_incremented": "totalBit18AlarmAmInCounterIncremented",
      "bit19_alarm_AM_wrongway_counter_incremented": "totalBit19AlarmAmWrongwayCounterIncremented",
      "bit20_alarm_BB1_out_counter_incremented": "totalBit20AlarmBb1OutCounterIncremented",
      "bit21_alarm_BB1_in_counter_incremented": "totalBit21AlarmBb1InCounterIncremented",
      "bit22_alarm_BB1_wrongway_counter_incremented": "totalBit22AlarmBb1WrongwayCounterIncremented",
      "bit23_alarm_BB2_out_counter_incremented": "totalBit23AlarmBb2OutCounterIncremented",
      "bit24_alarm_BB2_in_counter_incremented": "totalBit24AlarmBb2InCounterIncremented",
      "bit25_alarm_BB2_wrongway_counter_incremented": "totalBit25AlarmBb2WrongwayCounterIncremented",
      "bit26_alarm_DD_out_counter_incremented": "totalBit26AlarmDdOutCounterIncremented",
      "bit27_alarm_DD_in_counter_incremented": "totalBit27AlarmDdInCounterIncremented",
      "bit28_alarm_DD_wrongway_counter_incremented": "totalBit28AlarmDdWrongwayCounterIncremented",
      "bit29_external_alarm": "totalBit29ExternalAlarm"
    };

    const labels = Object.keys(aggregatedData);

    const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents")) || [{}];
    const trueAlarmEvents = Object.keys(TrueEvents[0]).filter((event) => TrueEvents[0][event] && eventMapping[event]);

    const series = trueAlarmEvents.map((trueEvent, index) => {
      const key = eventMapping[trueEvent];
      const dataSeries = labels.map((label) => aggregatedData[label][key] || 0);

      return {
        name: key.replace(/^totalBit\d+/, '').replace(/CounterIncremented$/, '').trim(),
        data: dataSeries,
        color: `hsl(${(index * 40) % 360}, 70%, 50%)`,
      };
    });

    return {
      options: {
        chart: {
          type: 'bar', stacked: true, toolbar: {
            show: true,
            tools: {
              download: true,
            },
            export: {
              csv: {
                filename: "RealTimeAlarmCount",
              },
            },
          },
        },
        xaxis: { categories: labels },
        legend: {
          show: true,
          position: 'left',
          horizontalAlign: 'left',

        }
      },
      series,
    };
  };




  return (
    <>
      <FormControlLabel control={<Checkbox checked={isCurrentHour} onChange={() => setIsCurrentHour(!isCurrentHour)} color="primary" />} label="Switch Real Time Occupancy" />
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <PulseLoader color="#3e95cd" loading={loading} size={15} />
        </Box>
      ) : error ? (
        <Typography align="center" sx={{ color: 'red' }}>{error}</Typography>
      ) : (
        <Grid container spacing={4} sx={{ padding: '10px' }}>
          <Grid item xs={12} md={6}>
            <Paper elevation={8} sx={{ padding: 2 }}>
              <Typography variant="h6" sx={{ fontSize: '14px', fontWeight: 'bold', color: '#444', textAlign: 'left' }}>
                Real-Time Footfall Count
              </Typography>


              <Chart options={footfallData.options} series={footfallData.series} type="bar" height={350} />
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={8} sx={{ padding: 2 }}>
              <Typography variant="h6" sx={{ fontSize: '14px', fontWeight: 'bold', color: '#444', textAlign: 'left' }}>
                Real-Time Alarm Count
              </Typography>
              <Chart options={alarmData.options} series={alarmData.series} type="bar" height={350} />
            </Paper>
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default FootfallRealTimeCount;
