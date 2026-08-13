import React, { useState, useEffect } from 'react';
import AuthService from '../AppComponents/AuthService';
import { Typography, Button, Avatar, IconButton, Box, MenuList, MenuItem, ListItemText, Drawer, Divider, Tooltip } from '@mui/material';
import { styled } from '@mui/system';
import { red, green, orange, purple, blue, grey } from '@mui/material/colors';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import StarIcon from '@mui/icons-material/Star';
import BusinessIcon from '@mui/icons-material/Business';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import StoreIcon from '@mui/icons-material/Store';
import LogoutIcon from '@mui/icons-material/Logout';
const apiUrl = import.meta.env.VITE_API_URL;
import axios from 'axios';
import CloseIcon from '@mui/icons-material/Close';

const StyledButton = styled(Button)({
  backgroundColor: red[500],
  color: 'white',
  '&:hover': {
    backgroundColor: red[700],
  },
  padding: '10px 20px',
  fontSize: '16px',
  borderRadius: '8px',
  transition: 'background-color 0.3s ease',
  boxShadow: '0 3px 5px 2px rgba(255, 105, 135, .3)',
});

const DrawerContent = styled(Box)({
  width: 240,
  padding: '20px',
  // background: 'linear-gradient(135deg, #2193b0 30%, #6dd5ed 90%)',
  background: "white",
  color: 'white',
  height: 'auto',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  transition: 'all 0.3s ease',
  borderRadius: '10px',
  boxShadow: '0 4px 8px 0 rgba(0, 0, 0, 0.2)',
  marginRight: 5,
  marginTop: 5
});

const StyledAvatar = styled(Avatar)(({ bgcolor }) => ({
  backgroundColor: bgcolor,
  width: 50,
  height: 50,
  transition: 'all 0.3s ease',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: '-10px',
}));

const UsernameBadge = styled(Box)({
  background: 'linear-gradient(135deg, #2193b0, #6dd5ed)',
  color: '#fff',
  padding: '2px 8px',
  borderRadius: '12px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
  display: 'flex',
  alignItems: 'center',
  marginLeft: '5px',
});

const getUserIcon = (userLevel) => {
  switch (userLevel) {
    case 'countryHead':
      return { icon: <StarIcon />, color: red[500] };
    case 'regionHead':
      return { icon: <BusinessIcon />, color: green[500] };
    case 'stateHead':
      return { icon: <LocationCityIcon />, color: orange[500] };
    case 'cityHead':
      return { icon: <LocationCityIcon />, color: purple[500] };
    case 'storeHead':
      return { icon: <StoreIcon />, color: blue[500] };
    default:
      return { icon: <AccountCircleIcon />, color: grey[500] };
  }
};

const getUserDescription = (userLevel) => {
  switch (userLevel) {
    case 'countryHead':
      return "Region"
    case 'regionalHead':
      return "Region"
    case 'stateHead':
      return "State"
    case 'cityHead':
      return "State"
    case 'storeHead':
      return "Store"
    default:
      return "other"
  }
};


const UserDetails = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userDetails, setUserDetails] = useState({
    username: '',
    companyName: '',
    userLevel: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);


  const getUserDetail = async () => {

    const { companyName, userLevel, description, userId } = AuthService.getUserDetails();
    const username = AuthService.getUsername();
    setLoading(true);
    try {
      const response = await axios.get(`${apiUrl}/Client/GetClientUser/${companyName}/${username}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },

      });


      setUserDetails({
        username: response?.data?.userPermission?.userID,
        companyName: response?.data?.userPermission?.companyName,
        userLevel: response?.data?.userPermission?.userLevel,
        description: response?.data?.userPermission?.description,
      });


    } catch (error) {
      console.error('Authentication error:', error.message);
      setError('Failed to User Detail. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {



    getUserDetail()
  }, [!userDetails]);

  const handleToggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('token-info');
    AuthService.removeToken();
    AuthService.removeUsername();
    AuthService.removeUserDetails();
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/login';
    alert('Logged out');
  };

  const { icon, color } = getUserIcon(userDetails.userLevel);

  return (
    <Box display="flex" flexDirection="column" alignItems="flex-end" sx={{ position: 'fixed', top: 30, right: 16 }}>
      {loading ? (
        <Typography variant="body1" color="textSecondary">Loading...</Typography>
      ) : (
        <Box display="flex" alignItems="center">
          <Tooltip title="User Details" arrow>
            <IconButton onClick={handleToggleDrawer} color="primary" sx={{ mb: 0.5, display: 'flex', alignItems: 'center' }}>

              <UsernameBadge sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  {userDetails.username}
                </Typography>

                <StyledAvatar bgcolor={color}>
                  {icon}
                </StyledAvatar>
              </UsernameBadge>


            </IconButton>
          </Tooltip>
        </Box>
      )}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleToggleDrawer}
        PaperProps={{
          sx: {
            background: 'transparent',
            boxShadow: 'none',
          },
        }}
      >
        <DrawerContent>
          <Box>
            <Typography
              variant="h7"
              component="div"
              gutterBottom
              sx={{ mb: 1, textAlign: 'center', fontWeight: 'bold', color: "black" }}
            >
              {userDetails.username}!
              <IconButton
                aria-label="close"
                sx={{ position: 'absolute', right: 20, top: 10 }}
                onClick={handleToggleDrawer}
              >
                <CloseIcon />
              </IconButton>
            </Typography>

            <Divider sx={{ background: 'white', mb: 1 }} />
            <MenuList>
              <MenuItem>
                <ListItemText primary="User Name" secondary={userDetails.username} sx={{
                  color: 'black', fontSize: "bold",
                  '& .MuiListItemText-primary': { fontSize: '14px' },
                  '& .MuiListItemText-secondary': { fontSize: '13px' }
                }} />
              </MenuItem>
              <MenuItem >
                <ListItemText primary="Company Name" secondary={userDetails.companyName} sx={{
                  color: 'black', fontSize: "bold",
                  '& .MuiListItemText-primary': { fontSize: '14px' },
                  '& .MuiListItemText-secondary': { fontSize: '13px' }
                }} />
              </MenuItem>
              <MenuItem>
                <ListItemText primary="User Level" secondary={userDetails.userLevel} sx={{
                  color: 'black', fontSize: "bold",
                  '& .MuiListItemText-primary': { fontSize: '14px' },
                  '& .MuiListItemText-secondary': { fontSize: '13px' }
                }} />
              </MenuItem>
              {userDetails.description && (
                <MenuItem>
                  <ListItemText
                    primary={getUserDescription(userDetails.userLevel)}
                    secondary={
                      userDetails.userLevel === "storeHead"
                        ? localStorage.getItem("StoreNameForuser") || "Default Store Name"
                        : userDetails.userLevel !== "cityHead"
                          ? userDetails.description
                          : userDetails.description.split('-')[0]
                    }
                    sx={{
                      color: 'black',
                      fontSize: "bold",
                      '& .MuiListItemText-primary': { fontSize: '14px' },
                      '& .MuiListItemText-secondary': { fontSize: '13px' }
                    }}
                  />
                </MenuItem>
              )}



              {userDetails.userLevel === "cityHead" &&
                <MenuItem>
                  <ListItemText primary="City"
                    secondary={userDetails.userLevel != "cityHead" ? userDetails.description : userDetails.description.split('-')[1]}
                    sx={{
                      color: 'black', fontSize: "bold",
                      '& .MuiListItemText-primary': { fontSize: '14px' },
                      '& .MuiListItemText-secondary': { fontSize: '13px' }
                    }}
                  />
                </MenuItem>
              }
            </MenuList>
          </Box>
          <Box display="flex" justifyContent="center" sx={{ mt: 0 }}>
            <StyledButton onClick={handleLogout}
              variant="contained"
              endIcon={<LogoutIcon />}
              sx={{ typography: { fontSize: 12 } }}
            >
              Logout
            </StyledButton>
          </Box>
        </DrawerContent>
      </Drawer>

    </Box>
  );
};

export default UserDetails;
