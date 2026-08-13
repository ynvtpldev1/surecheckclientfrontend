import React, { useState } from 'react';
import { TextField, Button, Typography, Avatar, Alert, Box, CircularProgress, InputAdornment } from '@mui/material';
import { FaUser, FaLock } from 'react-icons/fa';
import AuthService from '../AppComponents/AuthService';
import { useNavigate } from 'react-router-dom';
import { styled } from '@mui/system';
import { motion } from 'framer-motion';
import Link from '@mui/material/Link';

const Background = styled('div')({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  paddingLeft: '10%',  // Move the form container towards the center from the left edge
});

const BackgroundAnimation = styled(motion.div)({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  backgroundImage: 'url(/SecureClientBackground.png)',  // Corrected to use url()
  backgroundSize: 'cover',  // Ensure the image covers the whole background

});

const FormContainer = styled(motion.div)({
  backgroundColor: 'rgba(255, 255, 255, 0.7)', // Semi-transparent white
  padding: '2rem',
  borderRadius: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  zIndex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
});

const Logo = styled('img')({
  width: 160,
  height: 'auto',
  marginBottom: '1rem',
});

const IconContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  marginBottom: '1rem',
});

const StyledButton = styled(motion(Button))({
  marginTop: '1rem',
});



function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiUrl}/ClientAuth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      console.log(response.status);
      if (!response.ok) {
        throw new Error('Failed to authenticate');
      }

      console.log(response);
      const data = await response.json();
      const token = data.token;
      const userId = data.userId;
      const userName = data.userName;
      const companyName = data.companyName;
      const userLevel = data.userLevel;
      const description = data.description;

      const base64Image = data.companyLogo;


      localStorage.setItem("LogoCompany", `data:image/png;base64,${base64Image}`);
      
      const reportPermission = data.reportPermission?.[0];
      if (reportPermission) {
        const storeReport = reportPermission.storeReport || false;
        const deviceReport = reportPermission.deviceReport || false;
        localStorage.setItem("StoreReport", storeReport);
        localStorage.setItem("DeviceReport", deviceReport);
      }

      AuthService.setToken(token);
      AuthService.setUsername(username);
      AuthService.setUserDetails({ companyName, userLevel, description, userId });
      navigate('/dashboard');
    } catch (error) {
      console.error('Authentication error:', error.message);
      setError(`Error:${error.message}`);
    } finally {
      setLoading(false);
    }
  };


  return (
    <>
      <Background>
        <BackgroundAnimation />
        <FormContainer
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Logo src="/surecheck.png" alt="Logo" />
          {error && (
            <Alert severity="error" style={{ marginBottom: 10 }}>
              {error}
            </Alert>
          )}
          <form onSubmit={handleLogin}>
            <IconContainer>
              <Avatar style={{ backgroundColor: '#3f51b5', color: 'white', marginRight: '8px' }}>
                <FaUser />
              </Avatar>
              <TextField
                label="Username"
                variant="outlined"
                fullWidth
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                InputLabelProps={{ style: { color: '#3f51b5' } }}
                InputProps={{
                  style: { borderRadius: '10px' },
                }}
                disabled={loading}
              />
            </IconContainer>
            <IconContainer>
              <Avatar style={{ backgroundColor: '#f50057', color: 'white', marginRight: '8px' }}>
                <FaLock />
              </Avatar>
              <TextField
                label="Password"
                type="password"
                variant="outlined"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputLabelProps={{ style: { color: '#3f51b5' } }}
                InputProps={{
                  style: { borderRadius: '10px' },
                }}
                disabled={loading}
              />
            </IconContainer>
            <StyledButton
              variant="contained"
              color="primary"
              type="submit"
              fullWidth
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              sx={{ borderRadius: '10px' }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Login'}
            </StyledButton>

            <Typography variant="body2" style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link
            href="https://www.suresolutions.in/category/solutions/eas-systems-security-solutions/"
            target="_blank"
            rel="noopener"
            style={{ textDecoration: 'none', color: '#3f51b5', fontWeight: 'bold' }}
          >
            Visit our website
          </Link>
        </Typography>
          </form>
        </FormContainer>
        
      </Background>
    </>
  );
}

export default Login;
