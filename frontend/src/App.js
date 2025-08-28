import './App.css';
import { Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect, useState } from 'react';
import SummaryApi from './common';
import Context from './context';
import { useDispatch } from 'react-redux';
import { setUserDetails } from './store/userSlice';

function App() {
  const dispatch = useDispatch();
  const [cartProductCount, setCartProductCount] = useState(0);

  const fetchUserDetails = async () => {
    const dataResponse = await fetch(SummaryApi.current_user.url, {
      method: SummaryApi.current_user.method,
      credentials: 'include',
    });

    const dataApi = await dataResponse.json();

    if (dataApi.success) {
      dispatch(setUserDetails(dataApi.data));
    }
  };

  const fetchUserAddToCart = async () => {
    const dataResponse = await fetch(SummaryApi.addToCartProductCount.url, {
      method: SummaryApi.addToCartProductCount.method,
      credentials: 'include',
    });

    const dataApi = await dataResponse.json();

    setCartProductCount(dataApi?.data?.count);
  };

  useEffect(() => {
    /** user Details */
    fetchUserDetails();
    /** cart product count */
    fetchUserAddToCart();
  }, []);
useEffect(() => {
  let intervalId;
  let backendStarted = false;
  let toastId = null;

  // ⏳ Reload expiry window (e.g., 5 minutes)
  const RELOAD_EXPIRY = 5 * 60 * 1000;

  // ✅ Check if reload happened recently
  const lastReload = localStorage.getItem("backendReloadTime");
  const hasReloadedRecently =
    lastReload && Date.now() - parseInt(lastReload, 10) < RELOAD_EXPIRY;

  const checkBackendHealth = async () => {
    try {
      const response = await fetch(SummaryApi.health.url, {
        method: SummaryApi.health.method,
        credentials: "include",
      });

      if (response.status === 200) {
        if (!backendStarted) {
          backendStarted = true;

          const handleReload = () => {
            // 🚫 Only reload if not already done recently
            if (!hasReloadedRecently) {
              localStorage.setItem("backendReloadTime", Date.now().toString());
              window.location.reload();
            }
          };

          if (toastId) {
            toast.update(toastId, {
              render: "Backend is running!",
              type: "success",
              isLoading: false,
              autoClose: 1500,
              closeOnClick: true,
              draggable: true,
              onClose: handleReload,
            });
          } else {
            toast.success("Backend is running!", {
              autoClose: 1500,
              onClose: handleReload,
            });
          }
        }

        // ✅ stop polling once backend is healthy
        clearInterval(intervalId);
      }
    } catch (error) {
      if (!backendStarted && !toastId) {
        toastId = toast.loading("Backend is starting...");
      }
    }
  };

  // 🟢 Always poll, regardless of localStorage state
  checkBackendHealth();
  intervalId = setInterval(checkBackendHealth, 500);

  return () => clearInterval(intervalId);
}, []);





  return (
    <>
      <Context.Provider
        value={{
          fetchUserDetails, // user detail fetch
          cartProductCount, // current user add to cart product count
          fetchUserAddToCart,
        }}
      >
        <ToastContainer position="top-center" />

        <Header />
        <main className="min-h-[calc(100vh-120px)] pt-16">
          <Outlet />
        </main>
        <Footer />
      </Context.Provider>
    </>
  );
}

export default App;
