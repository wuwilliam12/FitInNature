import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Splash from "./pages/Splash";
import About from "./pages/About";

import Model1 from "./pages/model1/Model1";
import Instance1 from "./pages/model1/instances/Instance1";
import Instance2 from "./pages/model1/instances/Instance2";
import Instance3 from "./pages/model1/instances/Instance3";

import Model2 from "./pages/model2/Model2";
import Instance4 from "./pages/model2/instances/Instance4";
import Instance5 from "./pages/model2/instances/Instance5";
import Instance6 from "./pages/model2/instances/Instance6";

import Model3 from "./pages/model3/Model3";
import Instance7 from "./pages/model3/instances/Instance7";
import Instance8 from "./pages/model3/instances/Instance8";
import Instance9 from "./pages/model3/instances/Instance9";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Splash />} />

        <Route path="/about" element={<About />} />

        <Route path="/models/model1" element={<Model1 />} />
        <Route path="/models/model1/instance1" element={<Instance1 />} />
        <Route path="/models/model1/instance2" element={<Instance2 />} />
        <Route path="/models/model1/instance3" element={<Instance3 />} />

        <Route path="/models/model2" element={<Model2 />} />
        <Route path="/models/model2/instance4" element={<Instance4 />} />
        <Route path="/models/model2/instance5" element={<Instance5 />} />
        <Route path="/models/model2/instance6" element={<Instance6 />} />

        <Route path="/models/model3" element={<Model3 />} />
        <Route path="/models/model3/instance7" element={<Instance7 />} />
        <Route path="/models/model3/instance8" element={<Instance8 />} />
        <Route path="/models/model3/instance9" element={<Instance9 />} />
      </Routes>
    </Router>
  );
}



export default App;
