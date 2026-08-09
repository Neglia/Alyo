import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import DemoDay from './components/DemoDay.tsx';
import ProjectLanding from './components/ProjectLanding.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import './index.css';

const path =
  typeof window !== 'undefined'
    ? window.location.pathname.replace(/\/$/, '') || '/'
    : '/';
const isDemoDay = path === '/demo-day';
const isProjectLanding = path === '/proyecto';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {isProjectLanding ? (
        <ProjectLanding />
      ) : isDemoDay ? (
        <DemoDay />
      ) : (
        <App />
      )}
    </ErrorBoundary>
  </StrictMode>,
);
