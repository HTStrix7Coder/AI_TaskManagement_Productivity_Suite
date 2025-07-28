// Importing all necessary components
import Header from './Header.jsx'; // Header component
import Footer from './footer.jsx'; // Footer component
import Sapadu from './Sapadu.jsx'; // A custom component (maybe food-related from the name)
import Counter from './click.jsx'; // A counter component using useState
import Home from './Home.jsx';     // Home page component
import About from './About.jsx';   // About page component
import UseEffectDemo from './useeffectdemo.jsx'; // useEffect demonstration
import Forms  from './forms.jsx';
// Importing React Router components
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ProductForm from './ProductList.jsx';
// Main App component

function App() {
  return (
    <>
    <center>
      {/* Router setup for page navigation */}
      <Router>
        {/* Navigation Bar with Links to Routes */}
        <nav className="navbar">
          <Link to="/">Home</Link> | <Link to="/about">About</Link> | <Link to="/form">Contact Form</Link> | <Link to="/products">Products</Link>
        </nav>
        {/* Define Routes - maps URLs to components */}
        <Routes>
          <Route path="/" element={<Home />} />     {/* Renders Home component on '/' */}
          <Route path="/about" element={<About />} /> {/* Renders About component on '/about' */}
          <Route path="/form" element={<Forms />} />
          <Route path="/products" element={<ProductForm />} />
        </Routes>
      </Router>

      {/* These components are rendered on all pages (not route-specific) */}
      <div class = "links">
      <Footer />            {/* Displays a footer */}         {/* Displays your custom component */}
      <Counter />           {/* Counter demo using useState */}
      <UseEffectDemo />     {/* Demonstration of useEffect hook */}
      </div>
      </center>
    </>
  );
}

export default App;
