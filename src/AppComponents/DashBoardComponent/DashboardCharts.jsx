import React, { useEffect, useState } from 'react';
import { Box, Typography, CircularProgress, Grid, Paper, IconButton } from '@mui/material';
import Chart from 'react-apexcharts';
import { Download as DownloadIcon } from '@mui/icons-material';
import axios from 'axios';
import AuthService from '../AuthService';

const apiUrl = import.meta.env.VITE_API_URL;

const DashboardCharts = ({ filteredData, dateRange, setChartDataParent }) => {
  const [chartData, setChartData] = useState({
    footfallByRegion: [],
    storesByRegion: [],
    activeDevicesByRegion: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [labelKey, setLabelKey] = useState('region'); 
  const [xAxisTitle, setXAxisTitle] = useState('Region');
  const [valueKey, setValueKey] = useState(''); 
  const TrueEvents = localStorage.getItem("TrueEvents");

useEffect(() => {
  
  if (!localStorage.getItem('firstLoad')) {
    
    localStorage.setItem('firstLoad', 'true');
    window.location.reload();
  }
}, []);
const fetchChartData = async () => {
  setLoading(true);
  setError(null);

  const { companyName, userLevel } = AuthService.getUserDetails();
  const userName = AuthService.getUsername();

  if (userLevel === 'countryHead') {
    setLabelKey('region');
    setXAxisTitle('Region');
    setValueKey('storeCount'); 
} else if (userLevel === 'regionalHead') {
    setLabelKey('state');
    setXAxisTitle('State');
    setValueKey('storeCount'); 
} else if (userLevel === 'stateHead') {
    setLabelKey('city');
    setXAxisTitle('City');
    setValueKey('storeCount'); 
} else if (userLevel === 'cityHead' || userLevel === 'storeHead') {
    setLabelKey('storeName'); 
    setXAxisTitle('Store');
    setValueKey('deviceCount'); 
}


  const params = {
    companyname: companyName,
    userid: userName,
    Region: filteredData?.selectedRegions?.join(',') || null,
    State: filteredData?.selectedStates?.join(',') || null,
    City: filteredData?.selectedCities?.join(',') || null,
    Store: filteredData?.selectedStores?.join(',') || null,
    DeviceIDs: filteredData?.selectedDevices?.join(',') || null,
    StartDate: dateRange.startDate || null,
    EndDate: dateRange.endDate || null,
  };

  try {
    const response = await axios.get(`${apiUrl}/DashboardClient/Chart-Monthly`, { params });

    const currentMonth = response.data.currentMonth || [];
    const devices = response.data.devices || [];
    const storedeatils=response.data.storeDeatils||[];
    let footfallByRegion, storesByRegion, activeDevicesByRegion;

    
    if (userLevel === 'countryHead') {
      footfallByRegion = processCountryData(currentMonth, devices);
      storesByRegion = CountrygetRegionWithDevicesAndStores(devices);
      activeDevicesByRegion = CountrygetRegionWithDevicesAndStores(devices);
    } else if (userLevel === 'regionalHead') {
      footfallByRegion = processRegionData(currentMonth, devices);
      storesByRegion = RegionalgetStateWithDevicesAndStores(devices);
      activeDevicesByRegion = RegionalgetStateWithDevicesAndStores(devices);
    } else if (userLevel === 'stateHead') {
      footfallByRegion = processStateData(currentMonth, devices);
      storesByRegion = StategetCityWithDevicesAndStores(devices);
      activeDevicesByRegion = StategetCityWithDevicesAndStores(devices);
    } else if (userLevel === 'cityHead') {
      footfallByRegion = processCityData(currentMonth, devices,storedeatils);
      storesByRegion = CitygetStoresWithDevices(devices,storedeatils);
      activeDevicesByRegion = CitygetStoresWithDevices(devices,storedeatils);
    } else if (userLevel === 'storeHead') {
      footfallByRegion = processStoreData(currentMonth, devices,storedeatils);
      storesByRegion = StoregetStoresWithDevices(devices,storedeatils);
      activeDevicesByRegion = StoregetStoresWithDevices(devices,storedeatils);
    }

    setChartData((prevData) => ({
      ...prevData,
      footfallByRegion,
      storesByRegion,
      activeDevicesByRegion,
    }));

    setChartDataParent({
      footfallByRegion,
      storesByRegion,
      activeDevicesByRegion,
    });

  } catch (err) {
    setError(`Error fetching chart data. Please try again later.${err}`);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
 
  fetchChartData();

  
  const interval = setInterval(() => {
    fetchChartData();
  }, 20000); 
  return () => clearInterval(interval);
}, [filteredData, dateRange, setChartDataParent]);

 


  function CountrygetRegionWithDevicesAndStores(data) {
    const result = data.map(device => {
      return {
        region: device.region,
        deviceIds: device.deviceIds,
        storeIDs: device.storeIDs,
        deviceCount: device.deviceIds.length,
        storeCount: device.storeIDs.length
      };
    });
    return result;
  }

  const RegionalgetStateWithDevicesAndStores = (devices) => {
    return devices.map(device => {
      return {
        state: device.state,
        deviceIds: device.deviceIds,
        storeIDs: device.storeIDs,
        deviceCount: device.deviceIds.length,
        storeCount: device.storeIDs.length
      };
    });
  };

  const StategetCityWithDevicesAndStores = (devices) => {
    return devices.map(device => {
      return {
        city: device.city,
        deviceIds: device.deviceIds,
        storeIDs: device.storeIDs,
        deviceCount: device.deviceIds.length,
        storeCount: device.storeIDs.length
      };
    });
  };

  const CitygetStoresWithDevices = (devices, storeDetails, setError) => {
    try {
      console.log(devices);
      return devices.map((device) => {
  
       
        const storeID = Array.isArray(device.storeIDs) ? device.storeIDs[0] : device.storeIDs;
        const storeMatch = storeDetails.find((store) => store.storeID === storeID);
        const deviceMatch = devices.find(device => String(device.storeIDs).trim() === String(storeID).trim());
          const city = deviceMatch ? deviceMatch.city : "Unknown City";
          console.log(city);
        const locality = deviceMatch ? deviceMatch.localities : "Unknown Locality";
        if (!storeMatch) {
          console.warn(`No store found for storeID: ${storeID}`);
        }
  
        const storeName = storeMatch ? storeMatch.storeName : "Unknown Store";
  
        return {
          storeID, // Backend processing
          storeName:`${city}-${locality}-${storeName}`, // Frontend display
          deviceIds: device.deviceIds,
          deviceCount: device.deviceIds?.length || 0,
          storeCount: Array.isArray(device.storeIDs) ? device.storeIDs.length : 1, // Count of stores if storeIDs is an array
        };
      });
    } catch (error) {
      if (setError) {
        setError(`CitygetStoresWithDevices Error: ${error.message}`);
      } else {
        console.error(`CitygetStoresWithDevices Error: ${error.message}`);
      }
    }
  };
  
  
  


  const StoregetStoresWithDevices = (devices, storeDetails) => {
    const result = devices.map(device => {
      
        const storeID = Array.isArray(device.storeIDs) ? device.storeIDs[0] : device.storeIDs;
        
        const storeMatch = storeDetails.find(store => String(store.storeID).trim() === String(storeID).trim());
        const storeName = storeMatch ? storeMatch.storeName : "Unknown Store";
        localStorage.setItem("StoreNameForuser", `${storeName}`);

        const city = device.city || "Unknown City";
        const locality = device.localities || "Unknown Locality";
        
        const flattenedDeviceIds = Array.isArray(device.deviceIds) ? device.deviceIds.flat() : [];
      
        const finalObject = {
            storeID, // Backend processing
            storeName: `${city}-${locality}-${storeName}`, 
            deviceIds: flattenedDeviceIds,
            deviceCount: flattenedDeviceIds.length, // Count of flattened device IDs
            storeCount: 1 // Each entry represents one store, so this will always be 1
        };
      
        return finalObject;
    });
  
    return result;
};

  
  



  const processCountryData = (currentMonth, devices) => {
    const regionMap = new Map();
    devices.forEach((device) => {
      const region = device.region;
      if (!regionMap.has(region)) {
        regionMap.set(region, {
          totalInside: 0,
          totalOutside: 0,
          totalFootfall: 0,
          difference: 0,
        });
      }
      device.deviceIds.forEach((deviceId) => {
        const deviceData = currentMonth.find((event) => event.sensorID === deviceId);
        if (deviceData) {
          updateRegionMap(regionMap, region, deviceData);
        }
      });
    });
    return Array.from(regionMap, ([region, data]) => ({
      region,
      totalInside: data.totalInside,
      totalOutside: data.totalOutside,
      difference: data.difference,
    }));
  };

  const processRegionData = (currentMonth, devices) => {
    const stateMap = new Map();
    devices.forEach((device) => {
      const state = device.state;
      if (!stateMap.has(state)) {
        stateMap.set(state, {
          totalInside: 0,
          totalOutside: 0,
          totalFootfall: 0,
          difference: 0,
        });
      }
      device.deviceIds.forEach((deviceId) => {
        const deviceData = currentMonth.find((event) => event.sensorID === deviceId);
        if (deviceData) {
          updateRegionMap(stateMap, state, deviceData);
        }
      });
    });
    return Array.from(stateMap, ([state, data]) => ({
      state,
      totalInside: data.totalInside,
      totalOutside: data.totalOutside,
      difference: data.difference,
    }));
  };

  const processStateData = (currentMonth, devices) => {
    const cityMap = new Map();
    devices.forEach((device) => {
      const city = device.city;
      if (!cityMap.has(city)) {
        cityMap.set(city, {
          totalInside: 0,
          totalOutside: 0,
          totalFootfall: 0,
          difference: 0,
        });
      }
      device.deviceIds.forEach((deviceId) => {
        const deviceData = currentMonth.find((event) => event.sensorID === deviceId);
        if (deviceData) {
          updateRegionMap(cityMap, city, deviceData);
        }
      });
    });
    return Array.from(cityMap, ([city, data]) => ({
      city,
      totalInside: data.totalInside,
      totalOutside: data.totalOutside,
      difference: data.difference,
    }));
  };

  const processStoreData = (currentMonth, devices, StoresDetails) => {
      console.log(devices);
      console.log(StoresDetails);

    const storeMap = new Map();
    devices.forEach((device) => {
      const storeID = device.storeIDs;
      const flatDeviceIds = Array.isArray(device.deviceIds[0]) ? device.deviceIds[0] : device.deviceIds;

      if (!storeMap.has(storeID)) {
        storeMap.set(storeID, {
          totalInside: 0,
          totalOutside: 0,
          totalFootfall: 0,
          difference: 0,
        });
      }

      flatDeviceIds.forEach((deviceId) => {
        const deviceData = currentMonth.find((event) => event.sensorID === deviceId);
        if (deviceData) {
          updateRegionMap(storeMap, storeID, deviceData);
        }
      });
    });

    return Array.from(storeMap, ([storeID, data]) => {
      const deviceMatch = devices.find(device => String(device.storeIDs).trim() === String(storeID).trim());
      const storeMatch = StoresDetails.find(store => String(store.storeID).trim() === String(storeID).trim());
      console.log(storeMatch);
      const city = deviceMatch ? deviceMatch.city : "Unknown City";
      const locality = deviceMatch ? deviceMatch.localities : "Unknown Locality";
      const storeName = storeMatch ? storeMatch.storeName : "Unknown Store";

      return {
        storeID,
        storeName: `${city}-${locality}-${storeName}`,
        totalInside: data.totalInside,
        totalOutside: data.totalOutside,
        difference: data.difference,
      };
    });
};




const processCityData = (currentMonth, devices, StoresDetails) => {
  const cityMap = new Map();

  devices.forEach((device) => {
    const storeID = Array.isArray(device.storeIDs) ? device.storeIDs[0] : device.storeIDs;
    const storeMatch = StoresDetails.find(store => String(store.storeID) === String(storeID));
    const storeName = storeMatch ? storeMatch.storeName : "Unknown Store";


    if (!cityMap.has(storeID)) {
      cityMap.set(storeID, {
        storeID,
        storeName, // Attempt to set storeName during initialization
        totalInside: 0,
        totalOutside: 0,
        totalFootfall: 0,
        difference: 0,
      });
    }


    const flatDeviceIds = Array.isArray(device.deviceIds[0]) ? device.deviceIds.flat() : device.deviceIds;

    flatDeviceIds.forEach((deviceId) => {
      const deviceData = currentMonth.find((event) => event.sensorID === deviceId);
      if (deviceData) {
        updateRegionMap(cityMap, storeID, deviceData); // Ensure storeID is the key
      }
    });

  });

  // Calculate final result array by retrieving storeName directly from StoresDetails
  const result = Array.from(cityMap, ([storeID, data]) => {
    const storeMatch = StoresDetails.find(store => String(store.storeID) === String(storeID));
    const deviceMatch = devices.find(device => String(device.storeIDs).trim() === String(storeID).trim());
    const city = deviceMatch ? deviceMatch.city : "Unknown City";
    const locality = deviceMatch ? deviceMatch.localities : "Unknown Locality";
    const finalStoreName = storeMatch ? storeMatch.storeName : "Unknown Store (direct retrieval)";


    return {
      storeID,
      storeName: `${finalStoreName}-${locality}-${city}`, 
      totalInside: data.totalInside,
      totalOutside: data.totalOutside,
      difference: data.difference,
    };
  });

  return result;
};










  const updateRegionMap = (map, region, deviceData) => {
    const totalInside = deviceData.totalInside || 0;
    const totalOutside = deviceData.totalOutside || 0;
    const totalFootfall = totalInside + totalOutside;
    const difference = totalInside - totalOutside;

    const regionData = map.get(region) || { totalInside: 0, totalOutside: 0, totalFootfall: 0, difference: 0 };
    map.set(region, {
      totalInside: regionData.totalInside + totalInside,
      totalOutside: regionData.totalOutside + totalOutside,
      totalFootfall: regionData.totalFootfall + totalFootfall,
      difference: regionData.difference + difference,
    });
  };

  const downloadCSV = (data, labels, title) => {
    const rows = [labels.join(','), ...data.map((d) => Object.values(d).join(','))];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `${title}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const createLineChartData = (data, labelKey, valueKey, title) => {
    const lineSegments = []; 
    let currentSegment = [];
    let currentColorIndex = 0;
  
    for (let i = 0; i < data.length; i++) {
      currentSegment.push(data[i]);
  
      if (i === data.length - 1 || Math.abs(data[i + 1][valueKey] - data[i][valueKey]) > 5) {
        lineSegments.push({
          name: `${valueKey} segment ${currentColorIndex + 1}`,
          data: currentSegment.map(d => d[valueKey] || 0),
          color: ['#FF4560', '#00E396', '#008FFB', '#FEB019', '#775DD0', '#FF66C3'][currentColorIndex % 6], 
        });
        currentSegment = [];
        currentColorIndex++;
      }
    }
  
    return {
      series: lineSegments,
      options: {
        chart: {
          type: 'line',
          height: 350,
          toolbar: {
            show: true,
            tools: {
             
                zoom: false,
                zoomin: false,
                zoomout: false,
                pan: false,
                reset: false,
               
              download: true, // Enable download
            },
            export: {
              csv: {
                filename: title, // Use title for filename
              },
            },
          },
        },
        stroke: {
          curve: 'smooth',
        },
        xaxis: {
          categories: data.map(d => d[labelKey] || 'Unknown'),
          title: {
            text: title, // Set title as x-axis title
          },
        },
        yaxis: {
          title: {
            text: valueKey,
          },
        },
      },
    };
  };
  
  
  

  const createBarChartData = (data, labelKey, valueKey, title) => {
    return {
      series: [{
        name: valueKey,
        data: data.map(d => d[valueKey] || 0),
      }],
      options: {
        chart: {
          type: 'bar',
          height: 350,
          toolbar: {
            show: true,
            tools: {
              download: true,
            },
            export: {
              csv: {
                filename: title, // Use title for filename
              },
            },
          },
        },
        plotOptions: {
          bar: {
            distributed: true,
            borderRadius: 10,
            columnWidth: '30%',
          },
        },
        xaxis: {
          categories: data.map(d => d[labelKey] || 'Unknown'),
          title: {
            text: title, // Set title as x-axis title
          },
        },
        yaxis: {
          title: {
            text: valueKey,
          },
        },
        colors: data.map((_, index) => {
          const colors = ['#FF4560', '#00E396', '#008FFB', '#FEB019', '#775DD0', '#FF66C3'];
          return colors[index % colors.length];
        }),
      },
    };
  };
  
  
  

  const ApexStackedBarChart = ({ title, data, labelKey, valueKeys, colors }) => (
    <Paper
      elevation={0}
      sx={{
        padding: 2,
        width: 450,
        height: 450,
        margin: 1,
        borderRadius: '30px',
        boxShadow: '10px 10px 50px rgba(0,0,0.1,0.5)',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" align="center" sx={{ fontSize: '14px', fontWeight: 'bold', color: '#444' }}>
          {title}
        </Typography>
      </Box>
      <Chart
        options={{
          chart: {
            type: 'bar',
            stacked: true,
            height: 400,
            toolbar: {
              show: true,
              tools: {
                download: true,
              },
              export: {
                csv: {
                  filename: title, 
                },
              },
            },
          },
          plotOptions: {
            bar: {
              horizontal: false,
              borderRadius: 10,
              columnWidth: '30%',
            },
          },
          dataLabels: {
            enabled: false,
            offsetY: -10,
            style: {
              fontSize: '10px',
              colors: ['#304758'],
            },
          },
          xaxis: {
            categories: data.map(d => d[labelKey] || [labelKey]),
            title: {
              text: 'Region',
            },
          },
          yaxis: {
            title: {
              text: 'Footfall',
            },
          },
          legend: {
            position: 'bottom',
          },
          colors: colors,
          fill: {
            opacity: 1,
          },
        }}
        series={valueKeys.map((key) => ({
          name: key,
          data: data.map(d => d[key] || 0),
        }))}
        type="bar"
        height={320}
      />
    </Paper>
  );
  
  

  const LineChartComponent = ({ title, data, labelKey, valueKey }) => (
    <Paper
      elevation={8}
      sx={{
        padding: 2,
        width: 400,
        height: 450,
        margin: 1,
        borderRadius: '30px',
        boxShadow: '10px 10px 50px rgba(0,0,0.1,0.5)',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" align="center" sx={{ fontSize: '14px', fontWeight: 'bold', color: '#444' }}>
          {title}
        </Typography>
        
      </Box>
      <Chart
        options={createLineChartData(data, labelKey, valueKey, title).options}
        series={createLineChartData(data, labelKey, valueKey, title).series}
        type="line"
        height={350}
      />
    </Paper>
  );
  
  const BarChartComponent = ({ title, data, labelKey, valueKey }) => (
    <Paper
      elevation={8}
      sx={{
        padding: 2,
        width: 400,
        height: 450,
        margin: 1,
        borderRadius: '50px',
        boxShadow: '10px 10px 50px rgba(0,0,0.1,0.5)',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" align="center" sx={{ fontSize: '14px', fontWeight: 'bold', color: '#444' }}>
          {title}
        </Typography>
      </Box>
      <Chart
        options={createBarChartData(data, labelKey, valueKey,title).options}
        series={createBarChartData(data, labelKey, valueKey,title).series}
        type="bar"
        height={350}
      />
    </Paper>
  );
  

  return (
    <Box display="flex" justifyContent="center" padding={2} flexWrap="nowrap">
      {loading ? (
        <CircularProgress />
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <Grid container spacing={1} justifyContent="center" alignItems="center">
          <Grid item>
            <ApexStackedBarChart
              title={`Footfall By ${xAxisTitle}`}
              data={chartData.footfallByRegion}
              labelKey={labelKey}
              valueKeys={['totalInside', 'totalOutside', 'difference']}
              colors={['#d81b60', '#ff7043', '#0288d1']}
            />
          </Grid>
          <Grid item>
            <LineChartComponent
              title={`Stores By ${xAxisTitle}`}
              data={chartData.storesByRegion} 
              labelKey={labelKey} 
              valueKey={valueKey} 
              colors={['#00897b']}
            />
          </Grid>

          <Grid item>
            <BarChartComponent
              title={`Devices By ${xAxisTitle}`}
              data={chartData.storesByRegion} 
              labelKey={labelKey} 
              valueKey="deviceCount" 
              colors={['#388e3c']}
            />
          </Grid>

        </Grid>
      )}
    </Box>
  );
};

export default DashboardCharts;
