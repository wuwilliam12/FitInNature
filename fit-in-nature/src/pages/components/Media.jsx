import '../Universal.css';

function Media({ showMap, mapSrc, showImg, imgSrc }) {
  return (
    <>
        {/* Image section */}
        {showImg ? (
          <div className="images" style={showImg}>
            <h3 className='text-center'>Image:</h3>
            {/* <p>{showImg.display}</p>
            <p>{showMap.display}</p> */}
            <img
            width="100%"
            src={imgSrc}
            alt={imgSrc}>
            </img>

            <br></br>
            <br></br>
          </div>
        ) : (
          <p></p>
        )
        }
        
        {/* Map section */}
        {showMap ? (
          <div className="map" style={showMap}>
            <h3 className='text-center'>Map:</h3>
            <iframe
              width="100%"
              height="650px"
              frameborder="0"
              style={{border:"0"}}
              src={mapSrc}
              allowfullscreen
              title="Embedded Map">
            </iframe>

            <br></br>
            <br></br>
          </div>
        ) : (
          <p></p>
        )
        }
        
    </>
  );
}

export default Media;