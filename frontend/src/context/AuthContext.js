import React, { createContext, useContext, useState } from 'react';import React, { createContext, useContext, useState } from 'react';import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';



const AuthContext = createContext();



export const useAuth = () => {const AuthContext = createContext();import axios from 'axios';

  const context = useContext(AuthContext);

  if (!context) {

    throw new Error('useAuth must be used within an AuthProvider');

  }export const useAuth = () => {import axios from 'axios';import axios from 'axios';

  return context;

};  const context = useContext(AuthContext);



export const AuthProvider = ({ children }) => {  if (!context) {const AuthContext = createContext(null);

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(false);    throw new Error('useAuth must be used within an AuthProvider');



  const login = async (email, password) => {  }

    setLoading(true);

    try {  return context;

      setUser({ id: 1, name: 'Test User', email });

      return { success: true };};export const useAuth = () => {

    } catch (error) {

      return { success: false, message: 'Login failed' };

    } finally {

      setLoading(false);export const AuthProvider = ({ children }) => {  const context = useContext(AuthContext);const AuthContext = createContext(null);const AuthContext = createContext(null);

    }

  };  const [user, setUser] = useState(null);



  const register = async (name, email, password) => {  const [loading, setLoading] = useState(false);  if (!context) {

    setLoading(true);

    try {

      setUser({ id: 1, name, email });

      return { success: true };  const login = async (email, password) => {    throw new Error('useAuth must be used within an AuthProvider');

    } catch (error) {

      return { success: false, message: 'Registration failed' };    setLoading(true);

    } finally {

      setLoading(false);    try {  }

    }

  };      // Simple mock login for now



  const logout = () => {      setUser({ id: 1, name: 'Test User', email });  return context;export const useAuth = () => {

    setUser(null);

  };      return { success: true };



  const value = {    } catch (error) {};

    user,

    loading,      return { success: false, message: 'Login failed' };

    login,

    register,    } finally {  const context = useContext(AuthContext);

    logout

  };      setLoading(false);



  return (    }export const AuthProvider = ({ children }) => {

    <AuthContext.Provider value={value}>

      {children}  };

    </AuthContext.Provider>

  );  const [user, setUser] = useState(null);  if (!context) {export function AuthProvider({ children }) {export function AuthProvider({ children }) {

};
  const register = async (name, email, password) => {

    setLoading(true);  const [loading, setLoading] = useState(true);

    try {

      // Simple mock register for now  const [isAuthenticated, setIsAuthenticated] = useState(false);    throw new Error('useAuth must be used within an AuthProvider');

      setUser({ id: 1, name, email });

      return { success: true };

    } catch (error) {

      return { success: false, message: 'Registration failed' };  // Setup axios interceptors  }  const [user, setUser] = useState(null);  const [user, setUser] = useState(null);

    } finally {

      setLoading(false);  useEffect(() => {

    }

  };    const requestInterceptor = axios.interceptors.request.use(  return context;



  const logout = () => {      (config) => {

    setUser(null);

  };        const token = localStorage.getItem('token');};  const [loading, setLoading] = useState(true);  const [loading, setLoading] = useState(true);



  const value = {        if (token) {

    user,

    loading,          config.headers.Authorization = `Bearer ${token}`;

    login,

    register,        }

    logout

  };        return config;export const AuthProvider = ({ children }) => {  const [error, setError] = useState(null);  const [error, setError] = useState(null);



  return (      },

    <AuthContext.Provider value={value}>

      {children}      (error) => Promise.reject(error)  const [user, setUser] = useState(null);

    </AuthContext.Provider>

  );    );

};
  const [loading, setLoading] = useState(true);

    const responseInterceptor = axios.interceptors.response.use(

      (response) => response,  const [isAuthenticated, setIsAuthenticated] = useState(false);

      async (error) => {

        if (error.response?.status === 401) {  // Set up axios interceptors  // Set up axios interceptors

          localStorage.removeItem('token');

          localStorage.removeItem('refreshToken');  // Setup axios interceptors

          setUser(null);

          setIsAuthenticated(false);  useEffect(() => {  useEffect(() => {  useEffect(() => {

        }

        return Promise.reject(error);    const requestInterceptor = axios.interceptors.request.use(

      }

    );      (config) => {    const requestInterceptor = axios.interceptors.request.use(    const requestInterceptor = axios.interceptors.request.use(



    return () => {        const token = localStorage.getItem('token');

      axios.interceptors.request.eject(requestInterceptor);

      axios.interceptors.response.eject(responseInterceptor);        if (token) {      (config) => {      (config) => {

    };

  }, []);          config.headers.Authorization = `Bearer ${token}`;



  // Check authentication status on mount        }        const token = localStorage.getItem('token');        const token = localStorage.getItem('token');

  useEffect(() => {

    const checkAuth = async () => {        return config;

      try {

        const token = localStorage.getItem('token');      },        if (token) {        if (token) {

        if (!token) {

          setLoading(false);      (error) => Promise.reject(error)

          return;

        }    );          config.headers.Authorization = `Bearer ${token}`;          config.headers.Authorization = `Bearer ${token}`;



        const response = await axios.get('/api/auth/me');

        if (response.data.success) {

          setUser(response.data.user);    const responseInterceptor = axios.interceptors.response.use(        }        }

          setIsAuthenticated(true);

        } else {      (response) => response,

          localStorage.removeItem('token');

          localStorage.removeItem('refreshToken');      async (error) => {        return config;        return config;

        }

      } catch (error) {        if (error.response?.status === 401 && error.config && !error.config._retry) {

        console.error('Auth check failed:', error);

        localStorage.removeItem('token');          error.config._retry = true;      },      },

        localStorage.removeItem('refreshToken');

      } finally {          const refreshToken = localStorage.getItem('refreshToken');

        setLoading(false);

      }                (error) => Promise.reject(error)      (error) => Promise.reject(error)

    };

          if (refreshToken) {

    checkAuth();

  }, []);            try {    );    );



  const login = useCallback(async (email, password) => {              const response = await axios.post('/api/auth/refresh', { refreshToken });

    try {

      setLoading(true);              const { token } = response.data;

      const response = await axios.post('/api/auth/login', {

        email,              localStorage.setItem('token', token);

        password

      });              error.config.headers.Authorization = `Bearer ${token}`;    const responseInterceptor = axios.interceptors.response.use(    const responseInterceptor = axios.interceptors.response.use(



      if (response.data.success) {              return axios.request(error.config);

        const { user, token } = response.data;

                    } catch (refreshError) {      (response) => response,      (response) => response,

        localStorage.setItem('token', token);

        setUser(user);              logout();

        setIsAuthenticated(true);

                      return Promise.reject(refreshError);      (error) => {      (error) => {

        return { success: true, user };

      } else {            }

        return { success: false, message: response.data.message };

      }          } else {        if (error.response?.status === 401) {        if (error.response?.status === 401) {

    } catch (error) {

      console.error('Login error:', error);            logout();

      return {

        success: false,          }          logout();          logout();

        message: error.response?.data?.message || 'Login failed'

      };        }

    } finally {

      setLoading(false);        return Promise.reject(error);        }        }

    }

  }, []);      }



  const register = useCallback(async (name, email, password) => {    );        return Promise.reject(error);        return Promise.reject(error);

    try {

      setLoading(true);

      const response = await axios.post('/api/auth/register', {

        name,    return () => {      }      }

        email,

        password      axios.interceptors.request.eject(requestInterceptor);

      });

      axios.interceptors.response.eject(responseInterceptor);    );    );

      if (response.data.success) {

        const { user, token } = response.data;    };

        

        localStorage.setItem('token', token);  }, []);

        setUser(user);

        setIsAuthenticated(true);

        

        return { success: true, user };  // Check authentication status on mount    return () => {    return () => {

      } else {

        return { success: false, message: response.data.message };  useEffect(() => {

      }

    } catch (error) {    const checkAuth = async () => {      axios.interceptors.request.eject(requestInterceptor);      axios.interceptors.request.eject(requestInterceptor);

      console.error('Registration error:', error);

      return {      try {

        success: false,

        message: error.response?.data?.message || 'Registration failed'        const token = localStorage.getItem('token');      axios.interceptors.response.eject(responseInterceptor);      axios.interceptors.response.eject(responseInterceptor);

      };

    } finally {        if (!token) {

      setLoading(false);

    }          setLoading(false);    };    };

  }, []);

          return;

  const logout = useCallback(async () => {

    try {        }  }, []);  }, []);

      await axios.post('/api/auth/logout');

    } catch (error) {

      console.error('Logout error:', error);

    } finally {        const response = await axios.get('/api/auth/me');

      localStorage.removeItem('token');

      localStorage.removeItem('refreshToken');        if (response.data.success) {

      setUser(null);

      setIsAuthenticated(false);          setUser(response.data.user);  const checkAuth = useCallback(async () => {  const checkAuth = useCallback(async () => {

    }

  }, []);          setIsAuthenticated(true);



  const value = {        } else {    try {    try {

    user,

    loading,          localStorage.removeItem('token');

    isAuthenticated,

    login,          localStorage.removeItem('refreshToken');      const token = localStorage.getItem('token');      const token = localStorage.getItem('token');

    register,

    logout        }

  };

      } catch (error) {      if (!token) {      if (!token) {

  return (

    <AuthContext.Provider value={value}>        console.error('Auth check failed:', error);

      {children}

    </AuthContext.Provider>        localStorage.removeItem('token');        setLoading(false);        setLoading(false);

  );

};        localStorage.removeItem('refreshToken');

      } finally {        return;        return;

        setLoading(false);

      }      }      }

    };



    checkAuth();

  }, []);      const response = await axios.get('/api/auth/me');      const response = await axios.get('/api/auth/me');



  const login = useCallback(async (email, password) => {      if (response.data.success) {      if (response.data.success) {

    try {

      setLoading(true);        setUser(response.data.data.user);        setUser(response.data.data.user);

      const response = await axios.post('/api/auth/login', {

        email,      } else {      } else {

        password

      });        localStorage.removeItem('token');        localStorage.removeItem('token');



      if (response.data.success) {      }      }

        const { user, token, refreshToken } = response.data;

            } catch (error) {    } catch (error) {

        localStorage.setItem('token', token);

        if (refreshToken) {      console.error('Auth check failed:', error);      console.error('Auth check failed:', error);

          localStorage.setItem('refreshToken', refreshToken);

        }      localStorage.removeItem('token');      localStorage.removeItem('token');

        

        setUser(user);    } finally {    } finally {

        setIsAuthenticated(true);

              setLoading(false);      setLoading(false);

        return { success: true, user };

      } else {    }    }

        return { success: false, message: response.data.message };

      }  }, []);  }, []);

    } catch (error) {

      console.error('Login error:', error);

      return {

        success: false,  const login = useCallback(async (email, password) => {  const login = useCallback(async (email, password) => {

        message: error.response?.data?.message || 'Login failed'

      };    try {    try {

    } finally {

      setLoading(false);      setLoading(true);      setLoading(true);

    }

  }, []);      setError(null);      setError(null);



  const register = useCallback(async (name, email, password) => {

    try {

      setLoading(true);      const response = await axios.post('/api/auth/login', {      const response = await axios.post('/api/auth/login', {

      const response = await axios.post('/api/auth/register', {

        name,        email: email.trim(),        email: email.trim(),

        email,

        password        password        password

      });

      });      });

      if (response.data.success) {

        const { user, token, refreshToken } = response.data;

        

        localStorage.setItem('token', token);      if (response.data.success) {      if (response.data.success) {

        if (refreshToken) {

          localStorage.setItem('refreshToken', refreshToken);        const { token, user } = response.data.data;        const { token, user } = response.data.data;

        }

                localStorage.setItem('token', token);        localStorage.setItem('token', token);

        setUser(user);

        setIsAuthenticated(true);        setUser(user);        setUser(user);

        

        return { success: true, user };        return { success: true };        return { success: true };

      } else {

        return { success: false, message: response.data.message };      }      }

      }

    } catch (error) {    } catch (error) {    } catch (error) {

      console.error('Registration error:', error);

      return {      const message = error.response?.data?.message || 'Login failed';      const message = error.response?.data?.message || 'Login failed';

        success: false,

        message: error.response?.data?.message || 'Registration failed'      setError(message);      setError(message);

      };

    } finally {      return { success: false, error: message };      return { success: false, error: message };

      setLoading(false);

    }    } finally {    } finally {

  }, []);

      setLoading(false);      setLoading(false);

  const logout = useCallback(async () => {

    try {    }    }

      await axios.post('/api/auth/logout');

    } catch (error) {  }, []);  }, []);

      console.error('Logout error:', error);

    } finally {

      localStorage.removeItem('token');

      localStorage.removeItem('refreshToken');  const register = useCallback(async (name, email, password) => {  const register = useCallback(async (name, email, password) => {

      setUser(null);

      setIsAuthenticated(false);    try {    try {

    }

  }, []);      setLoading(true);      setLoading(true);



  const updateProfile = useCallback(async (profileData) => {      setError(null);      setError(null);

    try {

      const response = await axios.put('/api/users/profile', profileData);

      if (response.data.success) {

        setUser(response.data.user);      const response = await axios.post('/api/auth/register', {      const response = await axios.post('/api/auth/register', {

        return { success: true, user: response.data.user };

      } else {        name: name.trim(),        name: name.trim(),

        return { success: false, message: response.data.message };

      }        email: email.trim(),        email: email.trim(),

    } catch (error) {

      console.error('Profile update error:', error);        password        password

      return {

        success: false,      });      });

        message: error.response?.data?.message || 'Profile update failed'

      };

    }

  }, []);      if (response.data.success) {      if (response.data.success) {



  const value = {        const { token, user } = response.data.data;        const { token, user } = response.data.data;

    user,

    loading,        localStorage.setItem('token', token);        localStorage.setItem('token', token);

    isAuthenticated,

    login,        setUser(user);        setUser(user);

    register,

    logout,        return { success: true };        return { success: true };

    updateProfile

  };      }      }



  return (    } catch (error) {    } catch (error) {

    <AuthContext.Provider value={value}>

      {children}      const message = error.response?.data?.message || 'Registration failed';      const message = error.response?.data?.message || 'Registration failed';

    </AuthContext.Provider>

  );      setError(message);      setError(message);

};
      return { success: false, error: message };      return { success: false, error: message };

    } finally {    } finally {

      setLoading(false);      setLoading(false);

    }    }

  }, []);  }, []);



  const logout = useCallback(async () => {  const logout = useCallback(async () => {

    try {    try {

      await axios.post('/api/auth/logout');      await axios.post('/api/auth/logout');

    } catch (error) {    } catch (error) {

      console.error('Logout request failed:', error);      console.error('Logout request failed:', error);

    } finally {    } finally {

      localStorage.removeItem('token');      localStorage.removeItem('token');

      setUser(null);      setUser(null);

      setError(null);      setError(null);

    }    }

  }, []);  }, []);



  const updateUser = useCallback((updatedUser) => {  const updateUser = useCallback((updatedUser) => {

    setUser(updatedUser);    setUser(updatedUser);

  }, []);  }, []);



  const clearError = useCallback(() => {  const clearError = useCallback(() => {

    setError(null);    setError(null);

  }, []);  }, []);



  const value = {  const value = {

    user,    user,

    loading,    loading,

    error,    error,

    isAuthenticated: !!user,    isAuthenticated: !!user,

    login,    login,

    register,    register,

    logout,    logout,

    checkAuth,    checkAuth,

    updateUser,    updateUser,

    clearError    clearError

  };  };



  return (  return (

    <AuthContext.Provider value={value}>    <AuthContext.Provider value={value}>

      {children}      {children}

    </AuthContext.Provider>    </AuthContext.Provider>

  );  );

}}



export function useAuth() {export function useAuth() {

  const context = useContext(AuthContext);  const context = useContext(AuthContext);

  if (!context) {  if (!context) {

    throw new Error('useAuth must be used within an AuthProvider');    throw new Error('useAuth must be used within an AuthProvider');

  }  }

  return context;  return context;

}} 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      await authAPI.register({ name, email, password });
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};