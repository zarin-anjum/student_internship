import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right"/>
      <Navbar></Navbar>
      <AppRoutes />
      <Footer></Footer>
    </BrowserRouter>
  );
}

export default App;
