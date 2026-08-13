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
import { Tooltip } from '@mui/material'; 

const formatDateToDDMMYYYYWithTime = (dateString) => {
    const d = new Date(dateString);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    console.log(hours);
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds} hrs`;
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

const StoreReport = () => {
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
    const [data, setData] = useState([]);
    const [onlineDevices, setOnlineDevices] = useState([]);
    const [offlineDevices, setOfflineDevices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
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
    }, [pageIndex, filteredData]);

    const fetchData = async () => {
        const baseUrl = import.meta.env.VITE_API_URL;
        const url = `${baseUrl}/AdminReport/DeviceOFFONTiming`;

        try {
            setLoading(true);

            const companyName = AuthService.getUserDetails()?.companyName || 'DefaultCompany';
            const userName = AuthService.getUsername() || 'DefaultUser';

            const params = {
                companyName,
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

            const response = await axios.get(url, { params });

            const { filteredResult, storeDeatils } = response.data;

            // Map store names
            const storeDetailsMap = storeDeatils.reduce((acc, store) => {
                acc[store.storeID] = store.storeName;
                return acc;
            }, {});

            // Add rowId during the mapping process
            const flatData = filteredResult.map((device, index) => ({
                rowId: index + 1, // Calculate a unique rowId based on the index
                deviceId: device.deviceId,
                dStype: device.dStype,
                region: device.region,
                state: device.state,
                city: device.city,
                locality: device.locality,
                storeID: device.storeID,
                storeName: storeDetailsMap[device.storeID] || 'Unknown Store',
                adjustedStatus: device.adjustedStatus,
                totalDuration: device.totalDuration || 0,
                periodStartTime: formatDateToDDMMYYYYWithTime(device.periodStartTime),
                periodEndTime: formatDateToDDMMYYYYWithTime(device.periodEndTime),
            }));

            console.log(flatData);
            setData(flatData);
            setError(null);
        } catch (error) {
            setError('Error fetching data. Please check the API response or network connection.');
            console.error('Error fetching data:', error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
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


    const handleDownloadCSV = () => {
        const csvRows = [];
        const headers = [
            "Description",
            "Device Type",
            "Store ID",
            "Store Name",
            "Region",
            "State",
            "City",
            "Status",
            "Total Duration (mins)",
            "Start Time",
            "End Time",
        ];
        csvRows.push(headers.join(","));

        data.forEach((row) => {
            const values = [
                row.locality,
                row.dStype,
                row.storeID,
                row.storeName,
                row.region,
                row.state,
                row.city,
                row.adjustedStatus,
                row.totalDuration,
                row.periodStartTime,
                row.periodEndTime,
            ];
            csvRows.push(values.join(","));
        });

        const csvContent = `data:text/csv;charset=utf-8,${csvRows.join("\n")}`;
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "device_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };





    const columns = useMemo(() => [
        { field: "locality", headerName: "Description", width: 200 },
        { field: "dStype", headerName: "Device Type", width: 150 },
        { field: "storeID", headerName: "Store ID", width: 150 },
        
        { field: "region", headerName: "Region", width: 150 },
        { field: "state", headerName: "State", width: 150 },
        { field: "city", headerName: "City", width: 150 },
        { field: "storeName", headerName: "Store Name", width: 200 },
        { field: "adjustedStatus", headerName: "Status", width: 150 },
        { field: "totalDuration", headerName: "Total Duration (mins)", width: 200 },
        {
            field: "periodStartTime",
            headerName: "Start Time",
            width: 250,

        },
        {
            field: "periodEndTime",
            headerName: "End Time",
            width: 250,

        },
    ], []);




    return (
        <Box sx={{ display: 'flex', minHeight: '80vh' }}>
            <Sidebar />
            <Grid item xs={12} maxWidth="100%">
                <div style={{ padding: 10, display: 'flex', flexDirection: 'column', width: '100%', backgroundColor: 'white' }}>
                    <Box
                        mt={0}
                        mb={2}
                        sx={{
                            backgroundColor: '#87CEEB',
                            padding: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                        }}
                    >
                        <Typography
                            variant="h3"
                            align="center"
                            gutterBottom
                            sx={{
                                fontWeight: 500,
                                fontSize: 18,
                                backgroundColor: '#87CEEB',
                                color: 'white',
                            }}
                        >
                            {`Device on/off Report`}
                        </Typography>
                        <Tooltip title="Download Store Report" arrow>
                            <IconButton
                                onClick={handleDownloadCSV}
                                sx={{
                                    color: 'white',
                                    backgroundColor: '#4169E1',
                                    '&:hover': {
                                        backgroundColor: '#315a9c',
                                    },
                                    padding: '10px',
                                    marginTop: '5px',
                                }}
                            >
                                <DownloadIcon fontSize="medium" />
                            </IconButton>
                        </Tooltip>
                    </Box>


                    <Card variant="outlined" sx={{ boxShadow: 1 }}>
                        <CardContent>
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
                                        getRowId={(row) => row.rowId} // Use the calculated rowId
                                        sx={{
                                            '& .MuiDataGrid-row': {
                                                fontWeight: 'bold',
                                                backgroundColor: '#f5f5f5',
                                                color: '#333',
                                            },
                                            '& .MuiDataGrid-columnHeaders': {
                                                bgcolor: '#e3f2fd',
                                                color: 'black',
                                                fontWeight: 'bold',
                                            },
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

export default StoreReport;
