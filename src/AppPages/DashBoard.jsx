import React, { useState, useEffect, useCallback } from 'react';
import {
  Grid, Box, Typography, CircularProgress, Card, CardContent,
  useTheme, useMediaQuery, IconButton, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Tooltip, Fade, Collapse
} from '@mui/material';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';
import AuthService from '../AppComponents/AuthService';
import Sidebar from '../AppComponents/Sidebar';
import UserDetails from '../AppComponents/UserDetails';
import DropDownFilter from '../AppComponents/FilterDropdown';
import DateFilter from '../AppComponents/DashBoardComponent/DateFilter';
import DashboardCharts from '../AppComponents/DashBoardComponent/DashboardCharts';
import axios from 'axios';
import { Navigate } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import FootfallRealTimeCount from '../AppComponents/DashBoardComponent/FootFallChart';
const apiUrl = import.meta.env.VITE_API_URL;
const bitMapping = {
  bit0_pc_sensor_obstructed: 'totalBit0PcSensorObstructed',
  bit1_pc_outside: 'totalBit1PcOutside',
  bit2_pc_inside: 'totalBit2PcInside',
  bit3_tag_too_close: 'totalBit3TagTooClose',
  bit4_alarm_AM_wrongway: 'totalBit4AlarmAmWrongway',
  bit5_alarm_AM_criteria_A_or_B: 'totalBit5AlarmAmCriteriaAOrB',
  bit6_threshold_exceeded_BB1_top: 'totalBit6ThresholdExceededBb1Top',
  bit7_threshold_exceeded_BB1_bot: 'totalBit7ThresholdExceededBb1Bot',
  bit8_threshold_exceeded_BB2_top: 'totalBit8ThresholdExceededBb2Top',
  bit9_threshold_exceeded_BB2_bot: 'totalBit9ThresholdExceededBb2Bot',
  bit10_threshold_exceeded_DD_axis_X: 'totalBit10ThresholdExceededDdAxisX',
  bit11_threshold_exceeded_DD_axis_Y: 'totalBit11ThresholdExceededDdAxisY',
  bit12_threshold_exceeded_DD_axis_Z: 'totalBit12ThresholdExceededDdAxisZ',
  bit13_threshold_exceeded_Accelerometer_axis_X: 'totalBit13ThresholdExceededAccelerometerAxisX',
  bit14_threshold_exceeded_Accelerometer_axis_Y: 'totalBit14ThresholdExceededAccelerometerAxisY',
  bit15_threshold_exceeded_Accelerometer_axis_Z: 'totalBit15ThresholdExceededAccelerometerAxisZ',
  bit16_alarm_Jammer: 'totalBit16AlarmJammer',
  bit17_alarm_AM_out_counter_incremented: 'totalBit17AlarmAmOutCounterIncremented',
  bit18_alarm_AM_in_counter_incremented: 'totalBit18AlarmAmInCounterIncremented',
  bit19_alarm_AM_wrongway_counter_incremented: 'totalBit19AlarmAmWrongwayCounterIncremented',
  bit20_alarm_BB1_out_counter_incremented: 'totalBit20AlarmBb1OutCounterIncremented',
  bit21_alarm_BB1_in_counter_incremented: 'totalBit21AlarmBb1InCounterIncremented',
  bit22_alarm_BB1_wrongway_counter_incremented: 'totalBit22AlarmBb1WrongwayCounterIncremented',
  bit23_alarm_BB2_out_counter_incremented: 'totalBit23AlarmBb2OutCounterIncremented',
  bit24_alarm_BB2_in_counter_incremented: 'totalBit24AlarmBb2InCounterIncremented',
  bit25_alarm_BB2_wrongway_counter_incremented: 'totalBit25AlarmBb2WrongwayCounterIncremented',
  bit26_alarm_DD_out_counter_incremented: 'totalBit26AlarmDdOutCounterIncremented',
  bit27_alarm_DD_in_counter_incremented: 'totalBit27AlarmDdInCounterIncremented',
  bit28_alarm_DD_wrongway_counter_incremented: 'totalBit28AlarmDdWrongwayCounterIncremented',
  bit29_external_alarm: 'totalBit29ExternalAlarm',
  bit30_HW_error: 'totalBit30HwError',
  bit31_ID_collision: 'totalBit31IdCollision'
};

const EventMapping = {
  bit0_pc_sensor_obstructed: 'ObstructedCount',
  bit1_pc_outside: 'OUT',
  bit2_pc_inside: 'In',
  bit3_tag_too_close: 'TagTooClose',
  bit4_alarm_AM_wrongway: 'AlarmAmWrongway',
  bit5_alarm_AM_criteria_A_or_B: 'AlarmAmCriteriaAOrB',
  bit6_threshold_exceeded_BB1_top: 'ThresholdExceededBb1Top',
  bit7_threshold_exceeded_BB1_bot: 'ThresholdExceededBb1Bot',
  bit8_threshold_exceeded_BB2_top: 'ThresholdExceededBb2Top',
  bit9_threshold_exceeded_BB2_bot: 'ThresholdExceededBb2Bot',
  bit10_threshold_exceeded_DD_axis_X: 'ThresholdExceededDdAxisX',
  bit11_threshold_exceeded_DD_axis_Y: 'ThresholdExceededDdAxisY',
  bit12_threshold_exceeded_DD_axis_Z: 'ThresholdExceededDdAxisZ',
  bit13_threshold_exceeded_Accelerometer_axis_X: 'ThresholdExceededAccelerometerAxisX',
  bit14_threshold_exceeded_Accelerometer_axis_Y: 'ThresholdExceededAccelerometerAxisY',
  bit15_threshold_exceeded_Accelerometer_axis_Z: 'ThresholdExceededAccelerometerAxisZ',
  bit16_alarm_Jammer: 'AlarmJammer',
  bit17_alarm_AM_out_counter_incremented: 'AlarmAmOutCounterIncremented',
  bit18_alarm_AM_in_counter_incremented: 'AlarmAmInCounterIncremented',
  bit19_alarm_AM_wrongway_counter_incremented: 'AlarmAmWrongwayCounterIncremented',
  bit20_alarm_BB1_out_counter_incremented: 'AlarmBb1OutCounterIncremented',
  bit21_alarm_BB1_in_counter_incremented: 'AlarmBb1InCounterIncremented',
  bit22_alarm_BB1_wrongway_counter_incremented: 'AlarmBb1WrongwayCounterIncremented',
  bit23_alarm_BB2_out_counter_incremented: 'AlarmBb2OutCounterIncremented',
  bit24_alarm_BB2_in_counter_incremented: 'AlarmBb2InCounterIncremented',
  bit25_alarm_BB2_wrongway_counter_incremented: 'AlarmBb2WrongwayCounterIncremented',
  bit26_alarm_DD_out_counter_incremented: 'AlarmDdOutCounterIncremented',
  bit27_alarm_DD_in_counter_incremented: 'AlarmDdInCounterIncremented',
  bit28_alarm_DD_wrongway_counter_incremented: 'AlarmDdWrongwayCounterIncremented',
  bit29_external_alarm: 'ExternalAlarm',
  bit30_HW_error: 'HwError',
  bit31_ID_collision: 'IdCollision'
};


const EventCard = ({ trueEvents, monthlyCounts, sliderSettings, companyName }) => {
  const [companyLogo, setCompanyLogo] = useState(null);

  const colors = ['white']

  const getRandomColor = (index) => {
    return colors[index % colors.length]
  };

  useEffect(() => {
    const storedLogo = localStorage.getItem("LogoCompany");

    if (storedLogo) {
      setCompanyLogo(storedLogo);
    }
  }, []);

  const cleanEventKey = (key) => {
    return key.replace(/^bit\d+_/, "").replace(/_/g, " ");
  };


  return (
    <>

      {trueEvents.map((event, index) => (
        <Card
          key={index}
          sx={{
            marginBottom: 2,
            background: "lightBlue",
            color: 'white',
            borderRadius: 2,
            boxShadow: 3,
            transition: 'transform 0.3s ease-in-out',

          }}
        >

          <CardContent>
            <Typography
              variant="h7"
              component="div"
              style={{ marginLeft: 30, color: "black", fontWeight: "bold" }}
            >
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                sx={{ width: '100%', margin: '0 auto', marginBottom: 0.1 }}
              >
                <img
                  src="/surecheck.png"
                  alt="Logo"
                  style={{ width: '120px', height: '50px' }}
                />

                <div style={{ width: '5px', height: 'auto' }}></div>
                <Box
                  textAlign="right"
                  display="flex"
                  flexDirection="column"
                  alignItems="center"
                  sx={{ marginRight: '150px' }}
                >
                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt="Company Logo"
                      style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '20%',
                        objectFit: 'cover',
                        backgroundColor: 'transparent',
                        marginBottom: '1px',
                        marginRight: '2px'
                      }}
                    />
                  ) : (
                    <p style={{ display: 'inline', margin: 0 }}>Logo not available</p>
                  )}
                  <span>{companyName}</span>
                </Box>
              </Box>

            </Typography>




            <Slider {...sliderSettings}>
              {Object.entries(event).map(([key, value], subIndex) => (
                <>
                  <div
                    style={{

                      background: getRandomColor(subIndex),
                      width: "auto",

                      height: "30px",
                      margin: 1,
                      alignItems: "center",
                      justifyContent: "flex-start",
                      display: "flex",
                      padding: 5,
                      borderRadius: 10,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: key.length > 15 ? "normal" : "nowrap",
                    }}
                  >
                    <span style={{ fontSize: 14, color: "black", marginRight: 5 }}>
                    {`${cleanEventKey(key)}: ${monthlyCounts[bitMapping[key]] || 0}`}
                    </span>
                  </div>
                </>
              ))}
            </Slider>
          </CardContent>

        </Card>
      ))}
    </>
  );
};

const Dashboard = () => {

  const isAuthenticated = AuthService.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  const navigate = useNavigate();
  const { companyName, userLevel } = AuthService.getUserDetails();
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filteredData, setFilteredData] = useState(() => JSON.parse(localStorage.getItem('filteredData')) || {});
  const [dateRange, setDateRange] = useState(() => JSON.parse(localStorage.getItem('dateRange')) || { startDate: new Date('2024-01-01'), endDate: new Date() });
  const [chartData, setChartData] = useState({
    footfall: [],
    stores: [],
    activeDevices: []
  });
  const [monthlyData, setMonthlyData] = useState([]);
  const [monthlyCounts, setMonthlyCounts] = useState({});

  const fetchEvents = useCallback(async (filters = {}, dates = {}) => {
    setLoading(true);
    try {
      const params = {
        companyName,
        ...filters,
        ...(dates.startDate && { startDate: dates.startDate }),
        ...(dates.endDate && { endDate: dates.endDate })
      };

      const response = await axios.get(`${apiUrl}/DashboardClient/GetEventsForClient`, { params });

      const trueEvents = response.data.filter(event => {
        return Object.values(event);
      });


      localStorage.setItem("TrueEvents", JSON.stringify(trueEvents));

      const response2 = await axios.get(`${apiUrl}/DashboardClient/GetMonthlySummaryEvents`, { params });

      const eventsData = Array.isArray(response.data) ? response.data : [];
      const summaryData = response2.data || {};

      setEvents(eventsData);
      setSummary(summaryData);
      setMonthlyCounts(summaryData);
    } catch (err) {
      setError('An error occurred while fetching the events.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [companyName]);

  const fetchMonthlyData = useCallback(async (filters = {}, dates = {}) => {
    setLoading(true);
    try {
      const { companyName } = AuthService.getUserDetails();
      const userName = AuthService.getUsername();

      const params = {
        companyname: companyName,
        userid: userName,
        Region: filters?.selectedRegions?.join(',') || null,
        State: filters?.selectedStates?.join(',') || null,
        City: filters?.selectedCities?.join(',') || null,
        Store: filters?.selectedStores?.join(',') || null,
        DeviceIDs: filters?.selectedDevices?.join(',') || null,
        StartDate: dates.startDate,
        EndDate: dates.endDate,
      };

      const response = await axios.get(`${apiUrl}/DashboardClient/Chart-Monthly`, { params });
      const { currentMonth, devices } = response.data;

      const mappedMonthlyData = mapMonthlyData(currentMonth, devices, userLevel);

      setMonthlyData(mappedMonthlyData);

    } catch (err) {
      if (err.response) {
        console.error("Response Error:", err.response.data);
        setError(`Server Error: ${err.response.data.message || 'An error occurred while fetching the monthly data.'}`);
      } else {
        console.error("Error:", err.message);
        setError(`Client Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  }, []);


  const mapMonthlyData = (currentMonth, devices, userLevel) => {
    const dataBySensorId = currentMonth.reduce((acc, item) => {
      acc[item.sensorID] = item;
      return acc;
    }, {});


    const mappedData = devices.map(device => {
      const deviceIdsFlattened = Array.isArray(device.deviceIds[0]) ? device.deviceIds[0] : device.deviceIds;
      const deviceData = deviceIdsFlattened.map(id => dataBySensorId[id] || {});

      const TrueCoulumns = JSON.parse(localStorage.getItem("TrueEvents"));
      const trueAllEvents = Object.entries(TrueCoulumns[0])
        .filter(([key, value]) => value === true)
        .map(([key]) => key);

      const normalizeKey = (key) => key.replace(/^totalBit\d+/, '').toLowerCase();

      const baseStructure = {};
      if (userLevel === 'countryHead') {
        baseStructure.Region = device.region;
      } else if (userLevel === 'regionalHead') {
        baseStructure.States = device.state;
      } else if (userLevel === 'stateHead') {
        baseStructure.City = device.city;
      } else if (userLevel === 'cityHead' || userLevel === 'storeHead') {
        baseStructure.StoreIDs = device.storeIDs;
      }

      const eventData = {
        PC_IN: deviceData.reduce((acc, data) => acc + (data.totalInside || 0), 0),
        PC_OUT: deviceData.reduce((acc, data) => acc + (data.totalOutside || 0), 0),
        ObstructedCount: deviceData.reduce((acc, data) => acc + (data.totalObstructed || 0), 0),
        TagTooClose: deviceData.reduce((acc, data) => acc + (data.totalTagTooClose || 0), 0),
        AlarmAMCriteriaAorB: deviceData.reduce((acc, data) => acc + (data.totalAlarmAMCriteriaAorB || 0), 0),
        AlarmAMWrongWay: deviceData.reduce((acc, data) => acc + (data.totalAlarmAMWrongWay || 0), 0),
        AlarmJammer: deviceData.reduce((acc, data) => acc + (data.totalAlarmJammer || 0), 0),
        HardwareErrors: deviceData.reduce((acc, data) => acc + (data.totalHWError || 0), 0),
        IdCollisions: deviceData.reduce((acc, data) => acc + (data.totalIDCollision || 0), 0),
        AlarmAmOut: deviceData.reduce((acc, data) => acc + (data.totalAlarmAMOutCounterIncremented || 0), 0),
        AlarmAmIn: deviceData.reduce((acc, data) => acc + (data.totalAlarmAMInCounterIncremented || 0), 0),
        AlarmBB1Out: deviceData.reduce((acc, data) => acc + (data.totalAlarmBB1OutCounterIncremented || 0), 0),
        AlarmBB1In: deviceData.reduce((acc, data) => acc + (data.totalAlarmBB1InCounterIncremented || 0), 0),
        AlarmBB2Out: deviceData.reduce((acc, data) => acc + (data.totalAlarmBB2OutCounterIncremented || 0), 0),
        AlarmBB2In: deviceData.reduce((acc, data) => acc + (data.totalAlarmBB2InCounterIncremented || 0), 0),
        AlarmDDOut: deviceData.reduce((acc, data) => acc + (data.totalAlarmDDOutCounterIncremented || 0), 0),
        AlarmDDIn: deviceData.reduce((acc, data) => acc + (data.totalAlarmDDInCounterIncremented || 0), 0),
        ThresholdExceededBB1Top: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededBB1Top || 0), 0),
        ThresholdExceededBB1Bot: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededBB1Bot || 0), 0),
        ThresholdExceededBB2Top: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededBB2Top || 0), 0),
        ThresholdExceededBB2Bot: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededBB2Bot || 0), 0),
        ThresholdExceededDDAxisX: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededDDAxisX || 0), 0),
        ThresholdExceededDDAxisY: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededDDAxisY || 0), 0),
        ThresholdExceededDDAxisZ: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededDDAxisZ || 0), 0),
        ThresholdExceededAccelerometerAxisX: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededAccelerometerAxisX || 0), 0),
        ThresholdExceededAccelerometerAxisY: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededAccelerometerAxisY || 0), 0),
        ThresholdExceededAccelerometerAxisZ: deviceData.reduce((acc, data) => acc + (data.totalThresholdExceededAccelerometerAxisZ || 0), 0),
      };


      const eventKeyMapping = {
        bit0_pc_sensor_obstructed: "ObstructedCount",
        bit1_pc_outside: "PC_OUT",
        bit2_pc_inside: "PC_IN",
        bit3_tag_too_close: "TagTooClose",
        bit4_alarm_AM_wrongway: "AlarmAMWrongWay",
        bit5_alarm_AM_criteria_A_or_B: "AlarmAMCriteriaAorB",
        bit6_threshold_exceeded_BB1_top: "ThresholdExceededBB1Top",
        bit7_threshold_exceeded_BB1_bot: "ThresholdExceededBB1Bot",
        bit8_threshold_exceeded_BB2_top: "ThresholdExceededBB2Top",
        bit9_threshold_exceeded_BB2_bot: "ThresholdExceededBB2Bot",
        bit10_threshold_exceeded_DD_axis_X: "ThresholdExceededDDAxisX",
        bit11_threshold_exceeded_DD_axis_Y: "ThresholdExceededDDAxisY",
        bit12_threshold_exceeded_DD_axis_Z: "ThresholdExceededDDAxisZ",
        bit13_threshold_exceeded_Accelerometer_axis_X: "ThresholdExceededAccelerometerAxisX",
        bit14_threshold_exceeded_Accelerometer_axis_Y: "ThresholdExceededAccelerometerAxisY",
        bit15_threshold_exceeded_Accelerometer_axis_Z: "ThresholdExceededAccelerometerAxisZ",
        bit16_alarm_Jammer: "AlarmJammer",
        bit17_alarm_AM_out_counter_incremented: "AlarmAmOut",
        bit18_alarm_AM_in_counter_incremented: "AlarmAmIn",
        bit19_alarm_AM_wrongway_counter_incremented: "AlarmAMwrongwaycounterincremented",
        bit20_alarm_BB1_out_counter_incremented: "AlarmBB1outcounterincremented",
        bit21_alarm_BB1_in_counter_incremented: "AlarmBB1incounterincremented",
        bit22_alarm_BB1_wrongway_counter_incremented: "AlarmBB1wrongwaycounterincremented",
        bit23_alarm_BB2_out_counter_incremented: "AlarmBB2outcounterincremented",
        bit24_alarm_BB2_in_counter_incremented: "AlarmBB2incounterincremented",
        bit25_alarm_BB2_wrongway_counter_incremented: "AlarmBB2wrongwaycounterincremented",
        bit26_alarm_DD_out_counter_incremented: "AlarmDDoutcounterincremented",
        bit27_alarm_DD_in_counter_incremented: "AlarmDDincounterincremented"
      };



      const filteredEventData = Object.fromEntries(
        trueAllEvents
          .map(key => [eventKeyMapping[key], eventData[eventKeyMapping[key]]])
          .filter(([key, value]) => key && value !== undefined)
      );

      return { ...baseStructure, ...filteredEventData };
    });




    return mappedData;
  };


  const validateFilters = useCallback(() => {
    if (!companyName || !filteredData) {
      return false;
    }
    return true;
  }, [companyName, filteredData]);

  useEffect(() => {
    if (!validateFilters()) {
      navigate(0);
    } else {
      fetchEvents(filteredData, dateRange);
      fetchMonthlyData(filteredData, dateRange);
    }
  }, [companyName, filteredData, dateRange, fetchEvents, fetchMonthlyData, validateFilters, navigate]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: isMobile ? 1 : 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
  };

  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handleSaveFilter = (data) => {
    setFilteredData(data);
    localStorage.setItem('filteredData', JSON.stringify(data));
    fetchEvents(data, dateRange);
    fetchMonthlyData(data, dateRange);
    setIsFilterOpen(false);
  };

  const handleDateApply = (dates) => {
    setDateRange(dates);
    localStorage.setItem('dateRange', JSON.stringify(dates));
    fetchEvents(filteredData, dates);
    fetchMonthlyData(filteredData, dates);
    setIsFilterOpen(false);
  };

  const getChartTitle = () => {
    const titles = {
      countryHead: 'Region',
      regionalHead: 'Region',
      stateHead: 'State',
      cityHead: 'City',
      storeHead: 'Store'
    };
    return titles[userLevel] || 'Region';
  };

  const formatDateRange = (startDate, endDate) => {
    const start = new Date(startDate).toLocaleDateString();
    const end = new Date(endDate).toLocaleDateString();
    return `${start} - ${end}`;
  };

  const filterTrueEvents = (events) => {
    return events.map(event => {
      return Object.fromEntries(
        Object.entries(event).filter(([key, value]) => value === true)
      );
    });
  };

  const trueEvents = filterTrueEvents(events);

  return (
    <Box sx={{ display: 'flex', background: 'linear-gradient(45deg, rgba(33, 147, 176, 0.1) 30%, rgba(109, 213, 237, 0.1) 90%)', overflow: 'auto' }}>

      <Grid container sx={{ height: '100%', flexGrow: 1, padding: 0 }}>
        <Grid item xs={12} sx={{ marginBottom: 2 }}>

          <Box sx={{ padding: 2, borderRadius: 2, boxShadow: 3 }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Typography color="error">{error}</Typography>
            ) : (
              <>
                <Box sx={{ marginBottom: 2 }}>
                  <Sidebar />
                  <EventCard trueEvents={trueEvents} monthlyCounts={monthlyCounts} sliderSettings={sliderSettings} companyName={companyName} />
                </Box>
                <Box sx={{ marginBottom: 2,minHeight:420  }}>
                  <FootfallRealTimeCount filteredData={filteredData} />
                </Box>
                <Box sx={{ marginBottom: 1, minHeight:520 }}>
                  <DashboardCharts filteredData={filteredData} dateRange={dateRange} setChartDataParent={setChartData} />
                </Box>

                <DataTable monthlyData={monthlyData} dateRange={dateRange} getChartTitle={getChartTitle} formatDateRange={formatDateRange} />
              </>
            )}
          </Box>
        </Grid>
        <UserDetails />

      </Grid>
      <FilterButton handleFilterToggle={handleFilterToggle} />
      <FilterCollapse
        isFilterOpen={isFilterOpen}
        handleFilterToggle={handleFilterToggle}
        handleSaveFilter={handleSaveFilter}
        handleDateApply={handleDateApply}
      />
    </Box>
  );
};

const DataTable = ({ monthlyData, dateRange, getChartTitle, formatDateRange }) => {
  const columns = Object.keys(monthlyData[0] || {});

  return (
    <TableContainer
      component={Paper}
      sx={{
        marginTop: 1,
        padding: 0,
        width: 'auto',
        borderRadius: 1,
        boxShadow: 1,
        maxHeight: 400, // Adjust this height as needed
        overflow: 'auto', // Ensure the container can scroll
        position: 'relative',
      }}
    >
      <Box sx={{ position: 'sticky', top: 0, zIndex: 0, background: '#fff' }}>
        <Typography
          variant="h6"
          align="center"
          sx={{
            fontSize: '16px',
            marginBottom: 1,
            fontWeight: 'bold',
            color: '#808080',
            padding: 1,
            borderRadius: 1,
            justifyContent: "flex-start",
            display: "flex"
          }}
        >
          {`Footfall (${formatDateRange(
            dateRange.startDate,
            dateRange.endDate
          )})`}
        </Typography>
      </Box>
      <Table stickyHeader sx={{ minWidth: 200 }}>
        <TableHead>
          <TableRow>
            {columns.map((col, index) => (
              <TableCell
                key={index}
                sx={{
                  position: 'sticky',
                  top: 48,
                  background: 'linear-gradient(45deg, #2193b0 150%, #6dd5ed 0%)',
                  color: '#fff',
                  fontWeight: 'bold',
                  zIndex: 1,
                  fontSize: 13,
                  minWidth: col.length * 10,
                  maxWidth: 150,
                  overflow: 'hidden', // Hide overflow text
                  textOverflow: 'ellipsis', // Add ellipsis for overflow text
                  whiteSpace: 'nowrap', // Prevent text wrapping
                }}
              >
                {col.replace(/([A-Z])/g, ' $1').trim()}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {monthlyData.length > 0 ? (
            monthlyData.map((data, index) => (
              <TableRow key={index}>
                {columns.map((col, colIndex) => (
                  <TableCell
                    key={colIndex}
                    sx={{ backgroundColor: '#e3f2fd', fontSize: 14 }}
                  >
                    {data[col]}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                align="center"
                sx={{ backgroundColor: '#e3f2fd', fontSize: 14 }}
              >
                No data found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};




const FilterButton = ({ handleFilterToggle }) => (
  <Tooltip title="Filter" placement="right" TransitionComponent={Fade} TransitionProps={{ timeout: 600 }}>
    <Box sx={{ position: 'fixed', left: 6, top: '30%', transform: 'translateY(50%)', display: 'flex', flexDirection: 'column' }}>
      <IconButton onClick={handleFilterToggle} sx={{ marginBottom: 1, background: 'linear-gradient(45deg, #2193b0 10%, #6dd5ed 90%)', color: '#fff' }}>
        <FilterListIcon />
      </IconButton>
    </Box>
  </Tooltip>
);

const FilterCollapse = ({ isFilterOpen, handleFilterToggle, handleSaveFilter, handleDateApply }) => (
  <Collapse in={isFilterOpen} timeout={500}>
    <Box sx={{
      position: 'fixed',
      left: 60,
      top: '30%',
      transform: 'translateY(-50%)',
      background: 'linear-gradient(10deg, #2193b0 0%, #6dd5ed 100%)',
      zIndex: 1000,
      boxShadow: 1,
      padding: 1,
      display: 'flex',
      flexDirection: 'row',
      borderRadius: 7,
    }}>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <DropDownFilter onSave={handleSaveFilter} />
        <DateFilter onApply={handleDateApply} />
      </Box>
      <IconButton onClick={handleFilterToggle} sx={{ marginLeft: 'auto', alignSelf: 'flex-start', color: '#fff' }}>
        <CloseIcon />
      </IconButton>
    </Box>
  </Collapse>
);

export default Dashboard;
