import React, { useState, useMemo } from 'react';
import {
  CssBaseline, Box, Container, Typography, Grid, Card, CardContent, Paper, IconButton,
} from '@mui/material';
import { styled, ThemeProvider, createTheme } from '@mui/material/styles';
import Sidebar from '../AppComponents/Sidebar';
import UserDetails from '../AppComponents/UserDetails';
import WeekendComparison from '../AppComponents/HoildayAnalysisComponents/CurrentvsLastSatSun';
import WeekendYearComparison from '../AppComponents/HoildayAnalysisComponents/CurrentYearvsLastYearAllsatSunday';
import MonthWeekendComparison from '../AppComponents/HoildayAnalysisComponents/MonthlycurrentvalastMonthsatsun';
import NationalHolidayComparison from '../AppComponents/HoildayAnalysisComponents/NationalHolidayComparision';
import YearendComparison from '../AppComponents/HoildayAnalysisComponents/YearscurrentVSlastYearSatSun';
import FilterDropDown from '../AppComponents/FilterDropdown';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';
import AuthService from '../AppComponents/AuthService';
import { Navigate } from 'react-router-dom';
import ErrorBoundary from '../AppComponents/ErrorBoundary'; // Ensure you have this component

const theme = createTheme({
  palette: {
    primary: {
      main: '#3f51b5',
    },
    secondary: {
      main: '#f50057',
    },
    background: {
      default: '#f0f2f5',
      paper: '#fff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(45deg, #6dd5ed 10%, #2193b0 70%)',
          minHeight: '100vh',
          margin: 0,
          padding: 0,
        },
      },
    },
  },
});

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5),
  backgroundColor: 'rgba(255, 255, 255, 0.8)', // Semi-transparent white
  borderRadius: theme.shape.borderRadius,
}));

const CardStyled = styled(Card)(({ theme, isHovered }) => ({
  transition: 'transform 0.3s, box-shadow 0.3s',
  transform: isHovered ? 'scale(1.07)' : 'scale(1)',
  boxShadow: isHovered ? '0 4px 20px rgba(0, 0, 0, 0.2)' : '0 2px 10px rgba(0, 0, 0, 0.1)',
  zIndex: isHovered ? 2 : 1,
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
}));

const ContainerStyled = styled(Container)(({ theme }) => ({
  background: 'linear-gradient(0deg, #6dd5ed 10%, #2193b0 100%)',
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  maxWidth: '100%',
}));

const HolidayCharts = () => {
  const isAuthenticated = AuthService.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const [hoveredCard, setHoveredCard] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filteredData, setFilteredData] = useState(() => {
    const savedData = localStorage.getItem('filteredData');
    return savedData ? JSON.parse(savedData) : null;
  });

  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  const handleSaveFilter = (data) => {
    setFilteredData(data);
    localStorage.setItem('filteredData', JSON.stringify(data));
    setIsFilterOpen(false);
  };

  // Use useMemo to prevent re-creation of chart components on every render
  const chartComponents = useMemo(() => [
    { component: WeekendComparison, key: 'weekendComparison' },
    { component: WeekendYearComparison, key: 'weekendYearComparison' },
    { component: MonthWeekendComparison, key: 'monthWeekendComparison' },
    { component: NationalHolidayComparison, key: 'nationalHolidayComparison' },
    { component: YearendComparison, key: 'yearendComparison' },
  ], []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <Grid container sx={{ flexGrow: 1, padding: 3 }}>
          <Grid item xs={12}>
            <ContainerStyled>
              <Typography variant="h4" gutterBottom align="center" sx={{ color: 'white', fontSize:  18 }}>
                Holiday Chart Analysis
              </Typography>
              <StyledPaper elevation={1}>
                <Grid container spacing={4}>
                  {chartComponents.map(({ component: Component, key }) => (
                    <Grid item xs={12}  key={key}>
                      <ErrorBoundary>
                            <Component filteredData={filteredData} />
                          </ErrorBoundary>
                    </Grid>
                  ))}
                </Grid>
              </StyledPaper>
            </ContainerStyled>
          </Grid>
          <Grid item xs={12}>
            <UserDetails />
          </Grid>
        </Grid>
      </Box>
      <IconButton
        onClick={handleFilterToggle}
        sx={{
          position: 'fixed',
          left: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'linear-gradient(45deg, #ff9800 10%, #ffb74d 90%)',
          zIndex: 1200,
          color: '#fff',
          '&:hover': {
            background: 'linear-gradient(45deg, #ffb74d 10%, #ff9800 90%)',
          },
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
            background: 'linear-gradient(10deg, #2193b0 0%, #6dd5ed 100%)',
            zIndex: 1000,
            boxShadow: 10,
            padding: 2,
            display: 'flex',
            flexDirection: 'row',
            borderRadius: 2,
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <FilterDropDown onSave={handleSaveFilter} />
          </Box>
          <IconButton onClick={() => setIsFilterOpen(false)} sx={{ marginLeft: 'auto', alignSelf: 'flex-start', color: '#fff' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      )}
    </ThemeProvider>
  );
};

export default HolidayCharts;
