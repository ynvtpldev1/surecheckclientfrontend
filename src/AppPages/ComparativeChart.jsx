import React, { useState } from 'react';
import {
 CssBaseline, ThemeProvider, createTheme, Box, Grid, Typography, Paper, styled, Container, IconButton
} from '@mui/material';
import ComparisonChartsContainer from '../AppComponents/ComparisonContainerComponent/ComparisonChartsContainer';
import Sidebar from '../AppComponents/Sidebar';
import UserDetails from '../AppComponents/UserDetails';
import AuthService from '../AppComponents/AuthService';
import FilterDropDown from '../AppComponents/FilterDropdown';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';
import { Navigate } from 'react-router-dom';

const data = {
 hourly: {
  labels: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00'],
  currentYear: [12, 19, 3, 5, 2, 3, 9],
  previousYear: [10, 14, 4, 6, 3, 2, 10],
 },
 daily: {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  currentYear: [10, 20, 30, 40, 50, 60, 70],
  previousYear: [5, 15, 25, 35, 45, 55, 65],
 },
 weekly: {
  labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  currentYear: [100, 200, 300, 400],
  previousYear: [150, 250, 350, 450],
 },
 monthly: {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  currentYear: [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000],
  previousYear: [900, 1900, 2900, 3900, 4900, 5900, 6900, 7900, 8900, 9900, 10900, 11900],
 },
 yearly: {
  labels: ['2019', '2020', '2021', '2022', '2023'],
  currentYear: [12000, 13000, 14000, 15000, 16000],
  previousYear: [11500, 12500, 13500, 14500, 15500],
 },
};

// Create a custom theme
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
   color: '#ffffff',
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
 transition: 'box-shadow 0.3s',
//  '&:hover': {
//   boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
//  },
}));

const ContainerStyled = styled(Container)(({ theme }) => ({
 background: 'linear-gradient(0deg, #6dd5ed 10%, #2193b0 100%)',
 padding: theme.spacing(3),
 borderRadius: theme.shape.borderRadius,
 maxWidth: '100%',
}));

const Comparative = () => {
  const isAuthenticated = AuthService.isAuthenticated();

 if (!isAuthenticated) {
   return <Navigate to="/login" />;  }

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

 return (
  <ThemeProvider theme={theme}>
   <CssBaseline />
   <Box sx={{ display: 'flex', minHeight: '100vh' }}>
    <Sidebar />
    <Grid container sx={{ flexGrow: 1, padding: 3 }}>
     <Grid item xs={12}>
      <ContainerStyled>
       <Typography variant="h6" sx={{ color: 'white' }} gutterBottom align="center">
        Comparative Analysis
       </Typography>
       {/* <StyledPaper elevation={1}> */}
        <Grid container spacing={4}>
         <Grid item xs={12}>
          <ComparisonChartsContainer data={data} />
         </Grid>
        </Grid>
       {/* </StyledPaper> */}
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
    //  '&:hover': {
    //   background: 'linear-gradient(45deg, #ffb74d 10%, #ff9800 90%)',
    //  },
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

export default Comparative;
