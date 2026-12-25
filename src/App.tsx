import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Weight } from './pages/Weight';
import { Measurements } from './pages/Measurements';
import { Exercises } from './pages/Exercises';
import { Programs } from './pages/Programs';
import { Settings } from './pages/Settings';
import { useStore } from './store';

function App() {
  const { settings } = useStore();

  // Apply dark mode on initial load
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="weight" element={<Weight />} />
          <Route path="measurements" element={<Measurements />} />
          <Route path="exercises" element={<Exercises />} />
          <Route path="programs" element={<Programs />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
