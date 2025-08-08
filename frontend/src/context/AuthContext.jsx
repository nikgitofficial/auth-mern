import { createContext, useState, useEffect } from "react";
import axios from "../api/axios";



export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  
const refreshAccessToken = async () => {
  try {
    const res = await axios.get("/auth/refresh");
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);  // <-- Save user info here
    axios.defaults.headers.common["Authorization"] = `Bearer ${res.data.accessToken}`;
  } catch (err) {
    setUser(null);
    setAccessToken(null);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    refreshAccessToken();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, accessToken, setAccessToken, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
