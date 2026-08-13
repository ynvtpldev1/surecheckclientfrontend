import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route } from 'react-router-dom'; // Import Redirect directly
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import App from './App';

import Login from './AppPages/Login';
import Dashboard from './AppPages/DashBoard';
import RealTime from './AppPages/RealTimeData/RealTime'
import Comparative from './AppPages/ComparativeChart'
import HolidayCharts from './AppPages/HoildayChart';
import LegacyReport from './AppPages/LegacyReport';
import StoreReport  from './AppPages/StoreReport';
import DeviceWiseReport from './AppPages/DeviceWiseReport'
const router = createBrowserRouter([
  
  { path: "/", element: <App /> },
  { path: "/Login", element: <Login /> },
  { path: "/Dashboard", element: <Dashboard /> },
  { path: "/RealTime", element: <RealTime /> },
  { path: "/ComparativeChart", element: <Comparative /> },
  { path: "/HolidayCharts", element: <HolidayCharts /> },
  { path: "/LegacyReport", element: <LegacyReport /> },
  { path: "/StoreReport", element: <StoreReport /> },
  { path: "/DeviceWiseReport", element: <DeviceWiseReport /> },

]);

function PrivateRoute({ component: Component, ...rest }) {
  return (
    <Route
      {...rest}
      render={(props) =>
        localStorage.getItem('token') ? (
          <Component {...props} />
        ) : (
          <Login /> // Use Redirect from react-router-dom
        )
      }
    />
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
