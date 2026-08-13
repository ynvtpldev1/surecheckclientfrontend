class AuthService {
  static getToken() {
    return localStorage.getItem('token');
  }

  static setToken(token) {
    localStorage.setItem('token', token);
  }

  static removeToken() {
    localStorage.removeItem('token');
  }

  static getUsername() {
    return localStorage.getItem('username');
  }

  static setUsername(username) {
    localStorage.setItem('username', username);
  }

  static removeUsername() {
    localStorage.removeItem('username');
  }

  static isAuthenticated() {
    return !!AuthService.getToken();
  }

  static setUserDetails({ companyName, userLevel, description, userId }) {
    localStorage.setItem("userId", userId),
    localStorage.setItem('companyName', companyName);
    localStorage.setItem('userLevel', userLevel);
    localStorage.setItem('description', description);
  }

  static getUserDetails() {
    return {
      userId : localStorage.getItem("userId"),
      companyName: localStorage.getItem('companyName'),
      userLevel: localStorage.getItem('userLevel'),
      description: localStorage.getItem('description'),
    };
  }

  static removeUserDetails() {
    localStorage.removeItem('companyName');
    localStorage.removeItem('userLevel');
    localStorage.removeItem('description');
  }
}

export default AuthService;
