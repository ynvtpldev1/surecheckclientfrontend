import React, { useState } from 'react';
import Login from '../AppPages/Login';
import Dashboard from '../AppPages/DashBoard';
import '../AppCss/Login.css';
function ParentComponent() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);
  const [userId, setUserId] = useState(null); // State variable to hold user ID

  const handleLoginSuccess = (isLoginSuccessful, userId) => {
    if (isLoginSuccessful) {
      setIsLoggedIn(true);
      setUserId(userId);
      setLoginFailed(false);
    } else {
      setLoginFailed(true);
    }
  };

  return (
    <>
      {!isLoggedIn && <Login onLoginSuccess={handleLoginSuccess} />}
      {isLoggedIn && <Dashboard userId={userId} />} {/* Pass userId to Dashboard */}
      {loginFailed && (
        <div className="alert alert-danger" role="alert">
          Login failed! Please try again.
        </div>
      )}
    </>
  );
}

export default ParentComponent;
