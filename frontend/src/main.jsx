import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/global/ErrorBoundary";
import "./rental.css";
import "./components/header/header.css";
import "./pages/Dashboard/RentHome.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary fallback={<div role="alert" className="page-state">Something went wrong. <button onClick={() => window.location.reload()}>Reload page</button></div>}>
    <BrowserRouter><App /></BrowserRouter>
  </ErrorBoundary>
);
