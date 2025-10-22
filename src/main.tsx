import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Import API test utilities in development
if (import.meta.env.DEV) {
  import('./utils/apiTest');
  import('./utils/testLogin');
  import('./utils/testRealAPI');
  import('./utils/testMenu');
  import('./utils/testUserManagement');
  import('./utils/testProducts');
  import('./utils/testProductsAPI');
  import('./utils/testURLFix');
}

createRoot(document.getElementById('root')!).render(<App />);
