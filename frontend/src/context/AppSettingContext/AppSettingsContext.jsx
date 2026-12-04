import { createContext, useContext, useState } from "react";

const AppSettingsContext = createContext();

export const AppSettingsProvider = ({ children }) => {
  const [currency, setCurrency] = useState("INR");

  return (
    <AppSettingsContext.Provider
      value={{
        currency,
        setCurrency,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppSettings = () => {
  return useContext(AppSettingsContext);
};
