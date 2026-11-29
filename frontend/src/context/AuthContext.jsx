import React, { createContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);
  const [user, setUser] = useState(null);
  const [institution, setInstitution] = useState(null);
  const [quizData, setQuizData] = useState([]);
  const [loading, setLoading] = useState(true);

  const addQuiz = (newQuiz) => {
    setQuizData((prevQuizData) => [...prevQuizData, newQuiz]);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('jwttokenuser');
    localStorage.removeItem('tokenExpiration');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('user');
    localStorage.removeItem('institution');
    setIsLoggedIn(false);
    setRole(null);
    setUser(null);
    setInstitution(null);
  }, []);

  const login = useCallback((authData) => {
    const storedRole = authData?.role || localStorage.getItem('role');
    const storedUser = authData?.user || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null);
    const storedInst = authData?.institution || (localStorage.getItem('institution') ? JSON.parse(localStorage.getItem('institution')) : null);

    setIsLoggedIn(true);
    setRole(storedRole);
    setUser(storedUser);
    setInstitution(storedInst);
  }, []);

  const updateUser = useCallback((newUserData) => {
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));
  }, []);

  useEffect(() => {
    const checkTokenExpiration = () => {
      const expirationTime = localStorage.getItem('tokenExpiration');
      const token = localStorage.getItem('jwttokenuser');

      if (!token || (expirationTime && Date.now() > Number(expirationTime))) {
        logout();
      } else {
        const storedRole = localStorage.getItem('role');
        const storedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
        const storedInst = localStorage.getItem('institution') ? JSON.parse(localStorage.getItem('institution')) : null;

        setIsLoggedIn(true);
        setRole(storedRole);
        setUser(storedUser);
        setInstitution(storedInst);
      }
      setLoading(false);
    };

    checkTokenExpiration();
    const interval = setInterval(checkTokenExpiration, 60000);
    return () => clearInterval(interval);
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        role,
        user,
        institution,
        loading,
        login,
        logout,
        updateUser,
        quizData,
        addQuiz
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
