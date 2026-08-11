import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import QuoteListPage from "./pages/QuoteListPage.jsx";
import QuoteFormPage from "./pages/QuoteFormPage.jsx";
import QuoteDetailPage from "./pages/QuoteDetailPage.jsx";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <Link to="/" className="app-title">
          HealthCoverSim
        </Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<QuoteListPage />} />
          <Route path="/quotes/new" element={<QuoteFormPage />} />
          <Route path="/quotes/:id" element={<QuoteDetailPage />} />
          <Route path="/quotes/:id/edit" element={<QuoteFormPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
