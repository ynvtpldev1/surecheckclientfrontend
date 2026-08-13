import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import 'react-datepicker/dist/react-datepicker.css';
import {
  Card, CardContent, Button, Select, MenuItem, FormControl, InputLabel,
  CircularProgress, Typography, Grid, Box, Pagination, CssBaseline, Container,
  IconButton,
} from '@mui/material';
import { DataGrid, useGridApiContext, useGridSelector, gridPageSelector, gridPageCountSelector } from '@mui/x-data-grid';
import { styled, ThemeProvider, createTheme } from '@mui/material/styles';
import AuthService from '../AppComponents/AuthService';
import { Navigate } from 'react-router-dom';
import UserDetails from '../AppComponents/UserDetails';
import Sidebar from '../AppComponents/Sidebar';
import FilterDropDown from '../AppComponents/FilterDropdown';
import DateFilter from '../AppComponents/DashBoardComponent/DateFilter';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';

const formatDateToDDMMYYYY = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const theme = createTheme({
  palette: {
    primary: { main: '#3f51b5' },
    secondary: { main: '#f50057' },
    background: { default: '#f5f5f5', paper: '#ffffff' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 600, color: '#333' },
    h6: { fontWeight: 500 },
    body1: { color: '#666' },
  },
});

const ContainerStyled = styled(Container)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  width: '100%',
  boxShadow: '0px 6px 32px rgba(0, 0, 0, 0.1)',
}));

const CustomPagination = () => {
  const apiContext = useGridApiContext();
  const page = useGridSelector(apiContext, gridPageSelector);
  const pageCount = useGridSelector(apiContext, gridPageCountSelector);

  return (
    <Pagination
      color="primary"
      count={pageCount}
      page={page + 1}
      onChange={(event, value) => apiContext.current.setPage(value - 1)}
      sx={{ my: 2 }}
    />
  );
};

const LegacyReport = () => {
  const initialStartDate = localStorage.getItem('startDate')
    ? new Date(localStorage.getItem('startDate'))
    : new Date();
  const initialEndDate = localStorage.getItem('endDate')
    ? new Date(localStorage.getItem('endDate'))
    : new Date();

  const handleDateApply = (dates) => {
    setStartDate(dates.startDate);
    setEndDate(dates.endDate);
    fetchData();
  };

  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [dataType, setDataType] = useState('Hourly');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const userName = AuthService.getUsername();
  const [filteredData, setFilteredData] = useState(() => {
    const savedData = localStorage.getItem('filteredData');
    return savedData ? JSON.parse(savedData) : null;
  });

  const isAuthenticated = AuthService.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  useEffect(() => {
    fetchData();
  }, [dataType, pageIndex, filteredData]);

  const fetchData = async (showLoader = true) => {
    const baseUrl = import.meta.env.VITE_API_URL;
    let url = `${baseUrl}/Legacy`;

    if (dataType === 'Hourly' || dataType === 'Live') {
      url += '/Data-Hourly';
    } else if (dataType === 'Daily') {
      url += '/Data-Daily';
    } else if (dataType === 'Summary') {
      url += '/Data-Summary';
    }

    try {
      if (showLoader) setLoading(true);
      const params = {
        companyName: AuthService.getUserDetails().companyName,
        userid: userName,
        startDatew: startDate ? startDate.toISOString().split('T')[0] : null,
        endDatew: endDate ? endDate.toISOString().split('T')[0] : null,
        page: pageIndex + 1,
      };

      if (filteredData?.selectedRegions?.length) {
        params.Region = filteredData.selectedRegions.join(',');
      }
      if (filteredData?.selectedStates?.length) {
        params.State = filteredData.selectedStates.join(',');
      }
      if (filteredData?.selectedCities?.length) {
        params.City = filteredData.selectedCities.join(',');
      }
      if (filteredData?.selectedStores?.length) {
        params.Stores = filteredData.selectedStores.join(',');
      }
      if (filteredData?.selectedDevices?.length) {
        params.DeviceIDs = filteredData.selectedDevices.join(',');
      }

      const response = await axios.get(url, { params });

      let resultData = [];
      if (dataType === 'Hourly' || dataType === 'Live') {
        resultData = response.data.flatMap((deviceData, index) => {
          const { device, events } = deviceData;
          return events.map((event, eventIndex) => ({
            ...event,
            srno: dataType === 'Live'
              ? `${device.deviceId || index}-${event.date || event.hour || 'live'}-${eventIndex}`
              : index * events.length + eventIndex,
            date: formatDate(event.date),
            region: device.region,
            state: device.state,
            city: device.city,
            storeID: device.storeID,
            locality:device.locality,
          }));
        });
      } else if (dataType === 'Daily') {
        resultData = response.data.flatMap((deviceData, index) => {
          const { device, dailyEvents } = deviceData;
          return dailyEvents.map((event, eventIndex) => ({
            ...event,
            srno: index * dailyEvents.length + eventIndex,
            date: formatDate(event.date),
            region: device.region,
            state: device.state,
            city: device.city,
            storeID: device.storeID,
            locality:device.locality,
          }));
        });
      } else if (dataType === 'Summary') {
        const defaultSummary = {
            totalBit0PcSensorObstructed: 0,
            totalBit1PcOutside: 0,
            totalBit2PcInside: 0,
            totalBit3TagTooClose: 0,
            totalBit4AlarmAmWrongway: 0,
            totalBit5AlarmAmCriteriaAOrB: 0,
            totalBit6ThresholdExceededBb1Top: 0,
            totalBit7ThresholdExceededBb1Bot: 0,
            totalBit8ThresholdExceededBb2Top: 0,
            totalBit9ThresholdExceededBb2Bot: 0,
            totalBit10ThresholdExceededDdAxisX: 0,
            totalBit11ThresholdExceededDdAxisY: 0,
            totalBit12ThresholdExceededDdAxisZ: 0,
            totalBit13ThresholdExceededAccelerometerAxisX: 0,
            totalBit14ThresholdExceededAccelerometerAxisY: 0,
            totalBit15ThresholdExceededAccelerometerAxisZ: 0,
            totalBit16AlarmJammer: 0,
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
            totalBit30HwError: 0,
            totalBit31IdCollision: 0,
        };
    
        resultData = response.data.map((deviceData, index) => {
            const { device, summary } = deviceData;
    
            return {
                ...defaultSummary,
                ...summary, // Overwrite defaults if summary is not null
                srno: index,
                sensorID: device.deviceId,
                region: device.region,
                state: device.state,
                city: device.city,
                storeID: device.storeID,
                locality:device.locality,
            };
        });
    }
    

      setData(resultData || []);
      setPageCount(response.data.totalPages || 0);
      setError(null);
    } catch (error) {
      setError('Error fetching data');
      console.error('Error fetching data:', error);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    if (dataType !== 'Live') return undefined;

    const intervalId = setInterval(() => {
      fetchData(false);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [dataType, pageIndex, filteredData, startDate, endDate]);



  const handleFilterChange = (e) => {
    const selectedType = e.target.value;
    setDataType(selectedType);
    setPageIndex(0);

    if (selectedType === 'Live') {
      const today = new Date();
      setStartDate(today);
      setEndDate(today);
    }
  };

  const handleDownload = () => {
    const csvRows = [];
    const headers = columns.map((col) => col.headerName);
    csvRows.push(headers.join(','));

    data.forEach((row) => {
      const values = columns.map((col) => row[col.field]);
      csvRows.push(values.join(','));
    });

    const csvData = csvRows.join('\n');
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `Legacy_Report_${dataType}_${formatDateToDDMMYYYY(startDate)}_to_${formatDateToDDMMYYYY(endDate)}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handleSaveFilter = (data) => {
    setFilteredData(data);
    localStorage.setItem('filteredData', JSON.stringify(data));
    setIsFilterOpen(false);
    fetchData();
  };

  const columns = useMemo(() => {

    const essentialColumns = [
        { field: 'locality', headerName: 'Description', width: 200 },
        { field: 'region', headerName: 'Region', width: 150 },
        { field: 'state', headerName: 'State', width: 150 },
        { field: 'city', headerName: 'City', width: 150 },
        { field: 'storeID', headerName: 'Store ID', width: 150 },
    ];

    const eventColumnMapping = {
        "totalBit0PcSensorObstructed": "bit0_pc_sensor_obstructed",
        "totalBit1PcOutside": "bit1_pc_outside",
        "totalBit2PcInside": "bit2_pc_inside",
        "totalBit3TagTooClose": "bit3_tag_too_close",
        "totalBit4AlarmAmWrongway": "bit4_alarm_AM_wrongway",
        "totalBit5AlarmAmCriteriaAOrB": "bit5_alarm_AM_criteria_A_or_B",
        "totalBit6ThresholdExceededBb1Top": "bit6_threshold_exceeded_BB1_top",
        "totalBit7ThresholdExceededBb1Bot": "bit7_threshold_exceeded_BB1_bot",
        "totalBit8ThresholdExceededBb2Top": "bit8_threshold_exceeded_BB2_top",
        "totalBit9ThresholdExceededBb2Bot": "bit9_threshold_exceeded_BB2_bot",
        "totalBit10ThresholdExceededDdAxisX": "bit10_threshold_exceeded_DD_axis_X",
        "totalBit11ThresholdExceededDdAxisY": "bit11_threshold_exceeded_DD_axis_Y",
        "totalBit12ThresholdExceededDdAxisZ": "bit12_threshold_exceeded_DD_axis_Z",
        "totalBit13ThresholdExceededAccelerometerAxisX": "bit13_threshold_exceeded_Accelerometer_axis_X",
        "totalBit14ThresholdExceededAccelerometerAxisY": "bit14_threshold_exceeded_Accelerometer_axis_Y",
        "totalBit15ThresholdExceededAccelerometerAxisZ": "bit15_threshold_exceeded_Accelerometer_axis_Z",
        "totalBit16AlarmJammer": "bit16_alarm_Jammer",
        "totalBit17AlarmAmOutCounterIncremented": "bit17_alarm_AM_out_counter_incremented",
        "totalBit18AlarmAmInCounterIncremented": "bit18_alarm_AM_in_counter_incremented",
        "totalBit19AlarmAmWrongwayCounterIncremented": "bit19_alarm_AM_wrongway_counter_incremented",
        "totalBit20AlarmBb1OutCounterIncremented": "bit20_alarm_BB1_out_counter_incremented",
        "totalBit21AlarmBb1InCounterIncremented": "bit21_alarm_BB1_in_counter_incremented",
        "totalBit22AlarmBb1WrongwayCounterIncremented": "bit22_alarm_BB1_wrongway_counter_incremented",
        "totalBit23AlarmBb2OutCounterIncremented": "bit23_alarm_BB2_out_counter_incremented",
        "totalBit24AlarmBb2InCounterIncremented": "bit24_alarm_BB2_in_counter_incremented",
        "totalBit25AlarmBb2WrongwayCounterIncremented": "bit25_alarm_BB2_wrongway_counter_incremented",
        "totalBit26AlarmDdOutCounterIncremented": "bit26_alarm_DD_out_counter_incremented",
        "totalBit27AlarmDdInCounterIncremented": "bit27_alarm_DD_in_counter_incremented",
        "totalBit28AlarmDdWrongwayCounterIncremented": "bit28_alarm_DD_wrongway_counter_incremented",
        "totalBit29ExternalAlarm": "bit29_external_alarm",
        "totalBit30HwError": "bit30_HW_error",
        "totalBit31IdCollision": "bit31_ID_collision"
    };

    const commonColumns = [
        { field: 'totalBit0PcSensorObstructed', headerName: 'Sensor Obstructed', width: 200 },
        { field: 'totalBit1PcOutside', headerName: 'Outside', width: 100 },
        { field: 'totalBit2PcInside', headerName: 'Inside', width: 100 },
        { field: 'totalBit3TagTooClose', headerName: 'Tag Too Close', width: 150 },
        { field: 'totalBit4AlarmAmWrongway', headerName: 'Alarm: Wrongway', width: 180 },
        { field: 'totalBit5AlarmAmCriteriaAOrB', headerName: 'Alarm: Criteria A/B', width: 200 },
        { field: 'totalBit6ThresholdExceededBb1Top', headerName: 'Threshold Exceeded BB1 Top', width: 220 },
        { field: 'totalBit7ThresholdExceededBb1Bot', headerName: 'Threshold Exceeded BB1 Bottom', width: 240 },
        { field: 'totalBit8ThresholdExceededBb2Top', headerName: 'Threshold Exceeded BB2 Top', width: 220 },
        { field: 'totalBit9ThresholdExceededBb2Bot', headerName: 'Threshold Exceeded BB2 Bottom', width: 240 },
        { field: 'totalBit10ThresholdExceededDdAxisX', headerName: 'Threshold Exceeded DD Axis X', width: 250 },
        { field: 'totalBit11ThresholdExceededDdAxisY', headerName: 'Threshold Exceeded DD Axis Y', width: 250 },
        { field: 'totalBit12ThresholdExceededDdAxisZ', headerName: 'Threshold Exceeded DD Axis Z', width: 250 },
        { field: 'totalBit13ThresholdExceededAccelerometerAxisX', headerName: 'Threshold Exceeded Accelerometer X', width: 280 },
        { field: 'totalBit14ThresholdExceededAccelerometerAxisY', headerName: 'Threshold Exceeded Accelerometer Y', width: 280 },
        { field: 'totalBit15ThresholdExceededAccelerometerAxisZ', headerName: 'Threshold Exceeded Accelerometer Z', width: 280 },
        { field: 'totalBit16AlarmJammer', headerName: 'Alarm: Jammer', width: 150 },
        { field: 'totalBit17AlarmAmOutCounterIncremented', headerName: 'Alarm: Out Counter Incremented', width: 280 },
        { field: 'totalBit18AlarmAmInCounterIncremented', headerName: 'Alarm: In Counter Incremented', width: 280 },
        { field: 'totalBit19AlarmAmWrongwayCounterIncremented', headerName: 'Alarm: Wrongway Counter Incremented', width: 310 },
        { field: 'totalBit20AlarmBb1OutCounterIncremented', headerName: 'Alarm: BB1 Out Counter Incremented', width: 320 },
        { field: 'totalBit21AlarmBb1InCounterIncremented', headerName: 'Alarm: BB1 In Counter Incremented', width: 320 },
        { field: 'totalBit22AlarmBb1WrongwayCounterIncremented', headerName: 'Alarm: BB1 Wrongway Counter Incremented', width: 350 },
        { field: 'totalBit23AlarmBb2OutCounterIncremented', headerName: 'Alarm: BB2 Out Counter Incremented', width: 320 },
        { field: 'totalBit24AlarmBb2InCounterIncremented', headerName: 'Alarm: BB2 In Counter Incremented', width: 320 },
        { field: 'totalBit25AlarmBb2WrongwayCounterIncremented', headerName: 'Alarm: BB2 Wrongway Counter Incremented', width: 350 },
        { field: 'totalBit26AlarmDdOutCounterIncremented', headerName: 'Alarm: DD Out Counter Incremented', width: 320 },
        { field: 'totalBit27AlarmDdInCounterIncremented', headerName: 'Alarm: DD In Counter Incremented', width: 320 },
        { field: 'totalBit28AlarmDdWrongwayCounterIncremented', headerName: 'Alarm: DD Wrongway Counter Incremented', width: 350 },
        { field: 'totalBit29ExternalAlarm', headerName: 'External Alarm', width: 180 },
        { field: 'totalBit30HwError', headerName: 'HW Error', width: 120 },
        { field: 'totalBit31IdCollision', headerName: 'ID Collision', width: 180 },
    ];

    const TrueEvents = JSON.parse(localStorage.getItem("TrueEvents"));
    const trueAllEvents = Object.entries(TrueEvents[0])
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

    const filteredColumns = commonColumns.filter(col => trueAllEvents.includes(eventColumnMapping[col.field]));

    if (dataType === 'Summary') {
        return [...essentialColumns, ...filteredColumns];
    } else if (dataType === 'Hourly' || dataType === 'Live') {
        return [
            ...essentialColumns,
            { field: 'date', headerName: 'Date', width: 150 },
            { field: 'hour', headerName: 'Hour', width: 100 },
            ...filteredColumns
        ];
    } else if (dataType === 'Daily') {
        return [
            ...essentialColumns,
            { field: 'date', headerName: 'Date', width: 150 },
            ...filteredColumns
        ];
    }
}, [dataType, startDate, endDate]);



  return (
      <Box sx={{ display: 'flex', minHeight: '80vh' }}>
        <Sidebar />
        <Grid item xs={12} maxWidth="100%">
          <div style={{ padding: 10, display: 'flex', flexDirection: 'column', width: '100%', backgroundColor: 'white' }}>
            <Box mt={0} mb={0} sx={{ backgroundColor: '#87CEEB' }}>
              <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 500, fontSize: 18, backgroundColor: '#87CEEB', color: 'white' }}>
                {`${dataType} Report`}
              </Typography>
              <Typography variant="h6" align="center" gutterBottom sx={{ color: 'white', fontSize: 14, backgroundColor: '#87CEEB' }}>
                {`(${formatDateToDDMMYYYY(startDate)} to ${formatDateToDDMMYYYY(endDate)})`}
              </Typography>
            </Box>
            <Card variant="outlined" sx={{ boxShadow: 1 }}>
              <CardContent>
                <Grid container spacing={1} alignItems="center" marginBottom={2}>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth variant="outlined">
                      <InputLabel style={{ fontSize: 12 }}>Select Data Type</InputLabel>
                      <Select value={dataType} onChange={handleFilterChange} label="Select Data Type">
                        <MenuItem style={{ fontSize: 12 }} value="Live">Live</MenuItem>
                        <MenuItem style={{ fontSize: 12 }} value="Hourly">Hourly</MenuItem>
                        <MenuItem style={{ fontSize: 12 }} value="Daily">Daily</MenuItem>
                        <MenuItem style={{ fontSize: 12 }} value="Summary">Summary</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <IconButton
                      onClick={handleDownload}
                      sx={{
                        backgroundColor: '#87CEEB',
                        color: 'white',
                        '&:hover': { backgroundColor: '#4169E1' },
                        marginTop: '0px',
                        padding: '8px',
                        borderRadius: '50%',
                      }}
                    >
                      <DownloadIcon />
                    </IconButton>
                  </Grid>
                </Grid>
                {loading ? (
                  <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
                    <CircularProgress />
                  </Box>
                ) : error ? (
                  <Typography color="error" align="center">{error}</Typography>
                ) : (
                  <Box sx={{ height: '80vh', width: '100%' }}>
                    <DataGrid
                      rows={data}
                      columns={columns}
                      pageSize={50}
                      rowsPerPageOptions={[50]}
                      getRowId={(row) => row.srno}
                      components={{ Pagination: CustomPagination }}
                      sx={{
                        '& .MuiDataGrid-row': { bgcolor: 'rgba(255, 255, 255, 3)', '&:hover': { bgcolor: 'rgba(224, 224, 224, 0.9)' },},
                        '& .MuiDataGrid-cell': { color: 'black', borderBottom: '1px solid #ddd' ,padding:'1',justifyContent: 'center', alignItems:'center' },
                        '& .MuiDataGrid-columnHeaders': { bgcolor: '#e3f2fd', color: 'black', borderBottom: '1px solid #ddd', fontWeight: 'bold', fontSize: 14 },
                        '& .MuiDataGrid-footerContainer': { justifyContent: 'end',height:'0.1vh' },
                        '& .MuiDataGrid-row MuiDataGrid-row--firstVisible':{minBlockSize:'1'}
                      }}
                    />
                  </Box>
                )}
              </CardContent>
            </Card>
          </div>
        </Grid>
        <Grid item xs={12}>
          <UserDetails />
        </Grid>
        <IconButton
          onClick={handleFilterToggle}
          sx={{
            position: 'fixed',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            background: '#87CEEB',
            zIndex: 1200,
            color: '#fff',
            '&:hover': { background: '#4169E1' },
          }}
        >
          <FilterListIcon />
        </IconButton>
        {isFilterOpen && (
          <Box
            sx={{
              position: 'fixed',
              left: 80,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'lightblue',
              zIndex: 1000,
              boxShadow: 10,
              padding: 2,
              display: 'flex',
              flexDirection: 'row',
              borderRadius: 2,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <FilterDropDown
                onSave={handleSaveFilter}
                sx={{ color: '#fff' }}
              />

              <DateFilter onApply={handleDateApply} />
            </Box>
            <IconButton onClick={() => setIsFilterOpen(false)} sx={{ marginLeft: 'auto', alignSelf: 'flex-start', color: '#fff' }}>
              <CloseIcon />
            </IconButton>
          </Box>
        )}
      </Box>
  );
};

export default LegacyReport;
