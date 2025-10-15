import React, { useContext } from "react";
import { Link } from "react-router-dom";

import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";

function Instance(props) {
  // Handle props, etc.

  return (
    <>
      <Navigation />


      <Media
        showImg={{ display: 'block' }}
        showMap={{ display: 'block' }}
        imgSrc=""
        mapSrc=""
      />

      <Footer />
    </>
  );
}

export default Instance;