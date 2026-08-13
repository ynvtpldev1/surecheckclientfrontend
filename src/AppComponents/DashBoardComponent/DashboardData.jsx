import React, { useState, useEffect, lazy, Suspense } from 'react';
import axios from 'axios';
import AuthService from '../AuthService';
import { Container, Typography, Box, CircularProgress, Alert, Paper } from '@mui/material';

const Pie = lazy(() => import('react-chartjs-2').then(module => ({ default: module.Pie })));
import 'chart.js/auto';

const GetDevicesForClient = () => {
  const [companyName, setCompanyName] = useState('');
  const [userName, setUserName] = useState('');
  const [userLevel, setUserLevel] = useState('');
  const [description, setDescription] = useState('');
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userDetails = AuthService.getUserDetails();
    const { companyName: defaultCompanyName, userName: defaultUserName, userLevel: defaultUserLevel, description: defaultDesc } = userDetails;

    setCompanyName(defaultCompanyName || '');
    setUserName(defaultUserName || '');
    setUserLevel(defaultUserLevel || '');
    setDescription(defaultDesc || '');

    fetchDevices(defaultCompanyName, defaultUserName, defaultUserLevel, defaultDesc);
  }, []);

  const fetchDevices = async (companyName, userName, userLevel, description) => {
    setLoading(true);
    try {
      const response = await axios.get(`https://localhost:7279/api/DashboardClient/GetDeviceForClient`, {
        params: { companyName, userName },
      });

      const fetchedDevices = response.data;
      const filteredDevices = filterDevices(fetchedDevices, userLevel, description);
      setDevices(filteredDevices);
      setLoading(false);
      setError(null);
    } catch (err) {
      setLoading(false);
      if (err.response && err.response.status === 404) {
        setError('Devices not found.');
      } else {
        setError('An error occurred while fetching devices.');
      }
      setDevices([]);
      console.error('Fetch error: ', err);
    }
  };

  const filterDevices = (devices, userLevel, description) => {
    switch (userLevel) {
      case 'countryHead':
        return devices;
      case 'regionalHead':
        return devices.filter(device => device.region === description);
      case 'stateHead':
        return devices.filter(device => device.state === description);
      case 'cityHead':
        const [state, city] = description.split("'-'");
        return devices.filter(device => device.state.trim() === state.trim() && device.city.trim() === city.trim());
      case 'storeHead':
        return devices.filter(device => device.storeID === description);
      default:
        return devices;
    }
  };

  const getChartData = (devices, userLevel) => {
    const dataCounts = devices.reduce((acc, device) => {
      const key = userLevel === 'countryHead' ? device.region : device.deviceId;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return {
      labels: Object.keys(dataCounts),
      datasets: [
        {
          data: Object.values(dataCounts),
          backgroundColor: [
            '#FF6384',
            '#36A2EB',
            '#FFCE56',
            '#4BC0C0',
            '#9966FF',
            '#FF9F40',
          ],
        },
      ],
    };
  };

  return (
    <Container>
      {loading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
          <CircularProgress />
        </Box>
      )}
      {!loading && error && (
        <Alert severity="error" sx={{ my: 4 }}>
          {error}
        </Alert>
      )}
      {!loading && devices.length > 0 && (
        <Box>
          <Typography variant="h4" gutterBottom>
            Devices
          </Typography>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              mb: 4,
              '&:hover': {
                boxShadow: 6,
                transform: 'scale(1.02)',
                transition: 'transform 0.3s ease-in-out',
              },
            }}
          >
            <Box display="flex" justifyContent="center">
              <div style={{ width: '300px', height: '300px' }}>
                <Suspense fallback={<CircularProgress />}>
                  <Pie data={getChartData(devices, userLevel)} />
                </Suspense>
              </div>
            </Box>
          </Paper>
        </Box>
      )}
      {!loading && devices.length === 0 && !error && (
        <Typography variant="h6" sx={{ my: 4 }}>
          No devices to display
        </Typography>
      )}
    </Container>
  );
};

export default GetDevicesForClient;
