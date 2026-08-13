import React, { useState } from 'react';
import { Drawer, IconButton, List, ListItem, ListItemIcon, ListItemText, Tooltip, Box } from '@mui/material';
import { Menu, ChevronLeft, Dashboard, ShowChart, CompareArrows, Event, TrendingUp,Store,PermDeviceInformation  } from '@mui/icons-material';
import '../AppCss/sidebar.css';

function Sidebar() {
    const [open, setOpen] = useState(false);
    const storeReportPermission = localStorage.getItem("StoreReport") === "true";
    const deviceReportPermission = localStorage.getItem("DeviceReport") === "true";
    const toggleDrawer = () => {
        setOpen(!open);
    };

    const links = [
        {
            title: 'Dashboard',
            href: '/Dashboard',
            icon: Dashboard,
        },
        {
            title: 'Real Time Data',
            href: '/RealTime',
            icon: ShowChart,
        },
        {
            title: 'Comparative Data',
            href: '/ComparativeChart',
            icon: CompareArrows,
        },
        {
            title: 'Holiday Analysis',
            href: '/HolidayCharts',
            icon: Event,
        },
        {
            title: 'Legacy Report',
            href: '/LegacyReport',
            icon: TrendingUp,
        },
        storeReportPermission && {
            title: 'Store Report',
            href: '/StoreReport',
            icon: Store,
        },
        deviceReportPermission && {
            title: 'Device Report',
            href: '/DeviceWiseReport',
            icon: PermDeviceInformation,
        },
    ].filter(Boolean);

    return (
        <div>
            <IconButton
                onClick={toggleDrawer}
                sx={{
                    position: 'fixed',
                    top: open ? '16px' : '16px',
                    left: open ? '160px' : '16px',
                    zIndex: 1300,
                    backgroundColor: 'white',
                    marginLeft: 1,
                    marginTop: 1,
                    fontSize:1,
                    boxShadow: 3,
                    transition: 'left 0.1s ease-in-out, top 0.3s ease-in-out', // Add easing for smoother transition
                }}
            >
                {open ? <ChevronLeft /> : <Menu />}
            </IconButton>

            <Drawer
                variant="persistent"
                anchor="left"
                open={open}
                sx={{
                    '& .MuiDrawer-paper': {
                        position: 'fixed',
                        width: open ? '200px' : '0px', 
                        height: '110vh',
                        maxHeight: '200vh',
                        boxSizing: 'border-box',
                        zIndex: 1200,
                        background: '#f3f4f7',
                        color: 'black',
                        paddingTop: '20px', // Ensure space for the IconButton
                        overflow: 'hidden',
                        transition: 'width 0.5s ease-in-out', // Add easing and adjust duration for smoother transition
                    },
                }}
            >
                
                <Box display="flex" alignItems="center" justifyContent="center" sx={{ width: '100px', margin: '0 auto', marginBottom:3 }}>
                    <img src="/surecheck.png" alt="Logo" style={{ width: '100%', height: 'auto' }} />
                </Box>
                <List>
                    {links.map((link, index) => (
                        <Tooltip title={link.title} placement="right" arrow key={index}>
                            <ListItem
                                button
                                component="a"
                                href={link.href}
                                sx={{
                                    '&.Mui-selected': {
                                        backgroundColor: '#1976d2',
                                        color: 'white',
                                    },
                                    '& .MuiListItemText-primary': {
                                        fontSize: 13, // Add this line to set the font size
                                    },
                                }}
                                selected={window.location.pathname === link.href}
                            >
                                <ListItemIcon>
                                    <link.icon style={{ color:  window.location.pathname === link.href ? 'white' :"black"}} />
                                </ListItemIcon>
                                <ListItemText primary={link.title} />
                            </ListItem>
                        </Tooltip>
                    ))}
                </List>
            </Drawer>
        </div>
    );
}

export default Sidebar;
