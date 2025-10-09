import React, { useContext } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import Media from "../../components/Media";
import { GreenSpacesContext } from "../../../App";

function Green_Space_Instance() {
  const { spaces, loading } = useContext(GreenSpacesContext);
  const { instanceId } = useParams();
  const decodedName = decodeURIComponent(instanceId);
  const space = spaces.find((s) => s.name === decodedName);

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="container py-5 text-center">
          <p>Loading...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!space) {
    return (
      <>
        <Navigation />
        <div className="container py-5">
          <p>No data found for this green space. Go back to{" "}
            <Link to="/models/green_spaces">Green Spaces</Link>.
          </p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />

      <div className="container py-5">
        <h1><strong>Name:</strong> {space.name}</h1>
        <p><strong>Type:</strong> {space.type}</p>
        <p><strong>Address:</strong> {space.address}</p>
        <p><strong>Operator:</strong> {space.operator}</p>
        <p><strong>County:</strong> {space.county}</p>
        <p><strong>Coordinates:</strong> {space.coordinates}</p>

        <Media
          showImg={{ display: "block" }}
          showMap={{ display: "block" }}
          imgSrc="https://placehold.co/600x400"  // optional placeholder
          mapSrc={`https://www.google.com/maps?q=${space.coordinates}&output=embed`}
        />
      </div>

      <Footer />
    </>
  );
}

export default Green_Space_Instance;