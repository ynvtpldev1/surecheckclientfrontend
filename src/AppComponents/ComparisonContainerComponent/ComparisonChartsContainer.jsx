import React, { useState } from 'react';
import { Container, Grid, Box } from '@mui/material';
import HourlyComparisonChart from './HourlyComparisonChart';
import DailyComparisonChart from './DailyComparisonChart';
import WeeklyComparisonChart from './WeeklyComparisonChart';
import MonthlyComparisonChart from './MonthlyComparisonChart';
import YearlyComparisonChart from './YearlyComparisonChart';

const ComparisonChartsContainer = ({ data }) => {
 const [hoveredIndex, setHoveredIndex] = useState(null);

 const handleMouseEnter = (index) => {
  setHoveredIndex(index);
 };

 const handleMouseLeave = () => {
  setHoveredIndex(null);
 };

 const chartComponents = [
  { component: <HourlyComparisonChart data={data.hourly} /> },
  { component: <DailyComparisonChart data={data.daily} /> },
  { component: <WeeklyComparisonChart data={data.weekly} /> },
  { component: <MonthlyComparisonChart data={data.monthly} /> },
  { component: <YearlyComparisonChart data={data.yearly} /> },
 ];

 return (
  <Container maxWidth="lg" sx={{ paddingTop: 2, paddingBottom: 4 }}>
   {/* <Grid container spacing={4}> */}
    {chartComponents.map((chart, index) => (
     <Grid
      item
      xs={12}  // Ensure the chart spans the entire row
      key={index}
     >
      <Box
       sx={{
        boxShadow: 3,
        borderRadius: 2,
        padding: 2,
        backgroundColor: '#f9f9f9',
        transform: hoveredIndex === index ? 'scale(1.05)' : 'scale(0.95)',
        transition: 'transform 0.3s ease-in-out',
        maxWidth: '100%', // Ensures the chart does not exceed the full width
        margin: '0 auto', // Center the chart within the container
       }}
      >
       {chart.component}
      </Box>
     </Grid>
    ))}
   {/* </Grid> */}
  </Container>
 );
};

export default ComparisonChartsContainer;
