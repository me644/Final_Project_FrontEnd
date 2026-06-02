import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useGetMe } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react/custom-fetch";

interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem("palmguard_token"));

  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem("palmguard_token"));
  }, []);

  const setToken = (newToken: string | null) => {
    if (newToken) {
      localStorage.setItem("palmguard_token", newToken);
    } else {
      localStorage.removeItem("palmguard_token");
    }
    setTokenState(newToken);
  };

  //  تعديل السطور دي لحل الخطأ
  // جرب هذا الحل إذا لم ينجح الحل السابق
const { data: user, isLoading } = useGetMe() as any;

  useEffect(() => {
    if (!isLoading && !user && token) {
      setToken(null);
    }
  }, [user, isLoading, token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        setToken,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
// import { useState, useEffect, createContext, useContext, ReactNode } from "react";
// import { useGetMe } from "@workspace/api-client-react";
// import { setAuthTokenGetter } from "@workspace/api-client-react/custom-fetch";

// interface AuthContextType {
//   token: string | null;
//   setToken: (token: string | null) => void;
//   isAuthenticated: boolean;
//   isLoading: boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [token, setTokenState] = useState<string | null>(() => localStorage.getItem("palmguard_token"));

//   useEffect(() => {
//     setAuthTokenGetter(() => localStorage.getItem("palmguard_token"));
//   }, []);

//   const setToken = (newToken: string | null) => {
//     if (newToken) {
//       localStorage.setItem("palmguard_token", newToken);
//     } else {
//       localStorage.removeItem("palmguard_token");
//     }
//     setTokenState(newToken);
//   };

//   const { data: user, isLoading } = useGetMe({
//     query: {
//       enabled: !!token,
//       retry: false,
//     }
//   });

//   useEffect(() => {
//     if (!isLoading && !user && token) {
//       // Token might be invalid
//       setToken(null);
//     }
//   }, [user, isLoading, token]);

//   return (
//     <AuthContext.Provider
//       value={{
//         token,
//         setToken,
//         isAuthenticated: !!user,
//         isLoading,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// }
