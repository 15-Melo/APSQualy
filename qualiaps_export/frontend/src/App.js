import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import ActionsList from "@/pages/ActionsList";
import ActionEditor from "@/pages/ActionEditor";
import Suivi from "@/pages/Suivi";
import Documents from "@/pages/Documents";
import Audits from "@/pages/Audits";
import Revues from "@/pages/Revues";
import IndicateursGlobal from "@/pages/IndicateursGlobal";
import IndicateursProcessus from "@/pages/IndicateursProcessus";
import { Toaster } from "sonner";

function App() {
  return (
    <div className="App">
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="actions" element={<ActionsList />} />
            <Route path="actions/new" element={<ActionEditor />} />
            <Route path="actions/:id" element={<ActionEditor />} />
            <Route path="suivi" element={<Suivi />} />
            <Route path="documents" element={<Documents />} />
            <Route path="audits" element={<Audits />} />
            <Route path="revues" element={<Revues />} />
            <Route path="indicateurs" element={<IndicateursGlobal />} />
            <Route path="indicateurs/:processus" element={<IndicateursProcessus />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
