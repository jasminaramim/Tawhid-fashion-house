import {createRoot} from 'react-dom/client';
import { StoreProvider } from './context/StoreContext';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StoreProvider>
    <CustomerAuthProvider>
      <App />
    </CustomerAuthProvider>
  </StoreProvider>
);
