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

export const useAppSettings = () => {
  return useContext(AppSettingsContext);
};
