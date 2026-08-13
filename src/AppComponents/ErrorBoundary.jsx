import React, { Component } from 'react';
import { Typography, Box } from '@mui/material';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    // Update state to render fallback UI on error
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details to an error reporting service, if needed
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            padding: 2,
            textAlign: 'center',
            backgroundColor: '#f8d7da',
            borderRadius: 1,
            color: '#721c24',
            border: '1px solid #f5c6cb',
            boxShadow: 3,
          }}
        >
          <Typography variant="h6">Something went wrong.</Typography>
          <Typography variant="body2">
            We're sorry, but something went wrong. Please try again later.
          </Typography>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
