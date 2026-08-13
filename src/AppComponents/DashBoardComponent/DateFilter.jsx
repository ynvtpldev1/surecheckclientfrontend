import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import { Box, Menu, MenuItem, IconButton, Button, Typography } from '@mui/material';
import { CalendarToday, Today, History, DateRange, Event } from '@mui/icons-material';

const DateFilter = ({ onApply }) => {
  const getStoredDate = (key, defaultDate) => {
    const storedDate = localStorage.getItem(key);
    return storedDate ? new Date(storedDate) : defaultDate;
  };

  const [startDate, setStartDate] = useState(getStoredDate('startDate', new Date()));
  const [endDate, setEndDate] = useState(getStoredDate('endDate', new Date()));
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    if (startDate && endDate) { // Check if startDate and endDate are not null
      localStorage.setItem('startDate', startDate.toISOString());
      localStorage.setItem('endDate', endDate.toISOString());
    }
  }, [startDate, endDate]);

  const handleApply = () => {
    if (startDate && endDate) { // Ensure both dates are valid before applying
      localStorage.setItem('startDate', startDate.toISOString());
      localStorage.setItem('endDate', endDate.toISOString());
      onApply({ startDate, endDate });
    }
  };

  const quickSelect = (option) => {
    const today = new Date();
    let newStartDate, newEndDate;
    switch (option) {
      case 'today':
        newStartDate = today;
        newEndDate = today;
        break;
      case 'yesterday':
        const yesterday = moment().subtract(1, 'days').toDate();
        newStartDate = yesterday;
        newEndDate = yesterday;
        break;
      case 'last7Days':
        newStartDate = moment().subtract(7, 'days').toDate();
        newEndDate = today;
        break;
      case 'last14Days':
        newStartDate = moment().subtract(14, 'days').toDate();
        newEndDate = today;
        break;
      case 'last30Days':
        newStartDate = moment().subtract(30, 'days').toDate();
        newEndDate = today;
        break;
      case 'thisMonth':
        newStartDate = moment().startOf('month').toDate();
        newEndDate = today;
        break;
      case 'lastMonth':
        newStartDate = moment().subtract(1, 'months').startOf('month').toDate();
        newEndDate = moment().subtract(1, 'months').endOf('month').toDate();
        break;
      case 'thisYear':
        newStartDate = moment().startOf('year').toDate();
        newEndDate = today;
        break;
      case 'lastYear':
        newStartDate = moment().subtract(1, 'years').startOf('year').toDate();
        newEndDate = moment().subtract(1, 'years').endOf('year').toDate();
        break;
      default:
        break;
    }
    setStartDate(newStartDate);
    setEndDate(newEndDate);
    handleClose();
  };

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Box display="flex" alignItems="center" gap="10px">
      <DatePicker
        selected={startDate}
        onChange={(date) => setStartDate(date)}
        selectsStart
        startDate={startDate}
        endDate={endDate}
        isClearable
      />
      <DatePicker
        selected={endDate}
        onChange={(date) => setEndDate(date)}
        selectsEnd
        startDate={startDate}
        endDate={endDate}
        isClearable
      />
      <IconButton onClick={handleClick}>
        <CalendarToday />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={() => quickSelect('today')}>
          <Today fontSize="2px" />
          <Typography variant="inherit">Today</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('yesterday')}>
          <History fontSize="2px" />
          <Typography variant="inherit">Yesterday</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('last7Days')}>
          <DateRange fontSize="2px" />
          <Typography variant="inherit">Last 7 Days</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('last14Days')}>
          <DateRange fontSize="2px" />
          <Typography variant="inherit">Last 14 Days</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('last30Days')}>
          <DateRange fontSize="2px" />
          <Typography variant="inherit">Last 30 Days</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('thisMonth')}>
          <Event fontSize="2px" />
          <Typography variant="inherit">This Month</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('lastMonth')}>
          <Event fontSize="2px" />
          <Typography variant="inherit">Last Month</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('thisYear')}>
          <Event fontSize="2px" />
          <Typography variant="inherit">This Year</Typography>
        </MenuItem>
        <MenuItem onClick={() => quickSelect('lastYear')}>
          <Event fontSize="2px" />
          <Typography variant="inherit">Last Year</Typography>
        </MenuItem>
      </Menu>
      <Button variant="contained" color="primary" onClick={handleApply}>
        Apply
      </Button>
    </Box>
  );
};

export default DateFilter;
