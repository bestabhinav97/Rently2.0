import { useRef, useState } from "react";
import "./HouseImages.css";

function HouseImages({ houseId, images, setImages }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedImages, setSelectedImages] = useState([]);
  const fileInputRef = useRef(null);

  const activeImage = images[activeIndex] ?? null;

  const handleSelectImages = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 3) {
      alert("Maximum 3 images allowed");
      return;
    }
    setSelectedImages(files);
  };

  const uploadImages = async () => {
    try {
      const formData = new FormData();
      selectedImages.forEach((file) => formData.append("images", file));
      const response = await fetch(
        `http://localhost:3000/house/uploadImages/${houseId}`,
        { method: "PATCH", body: formData, credentials: "include" }
      );
      const data = await response.json();
      setImages(data.images);
      setSelectedImages([]);
      setActiveIndex(0);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteImage = async (imagePath) => {
    try {
      const response = await fetch(
        `http://localhost:3000/house/deleteImage/${houseId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imagePath }),
        }
      );
      const data = await response.json();
      setImages(data.images);
      setActiveIndex(0);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="house-images">
      {/* Main viewer */}
      {activeImage ? (
        <div className="cover-container">
          <img
            src={`http://localhost:3000${activeImage}`}
            alt="House"
            className="cover-image"
          />
          <div className="cover-overlay">
            <span className="image-counter">
              {activeIndex + 1} / {images.length}
            </span>
            <button
              className="delete-cover-btn"
              onClick={() => deleteImage(activeImage)}
              aria-label="Delete image"
            >
              ✕
            </button>
          </div>
          {images.length > 1 && (
            <>
              <button
                className="nav-btn nav-btn--prev"
                onClick={() =>
                  setActiveIndex((i) => (i - 1 + images.length) % images.length)
                }
                aria-label="Previous"
              >
                ‹
              </button>
              <button
                className="nav-btn nav-btn--next"
                onClick={() => setActiveIndex((i) => (i + 1) % images.length)}
                aria-label="Next"
              >
                ›
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="empty-cover" onClick={() => fileInputRef.current.click()}>
          <span className="empty-cover-icon">+</span>
          <p className="empty-cover-title">Add house photos</p>
          <p className="empty-cover-sub">Upload up to 3 photos</p>
        </div>
      )}

      {/* Thumbnail strip + add button */}
      <div className="thumbnail-strip">
        {images.map((image, index) => (
          <button
            key={index}
            className={`thumbnail-btn ${index === activeIndex ? "thumbnail-btn--active" : ""}`}
            onClick={() => setActiveIndex(index)}
          >
            <img
              src={`http://localhost:3000${image}`}
              alt=""
              className="thumbnail-image"
            />
          </button>
        ))}
        {images.length < 3 && (
          <button
            className="add-thumbnail"
            onClick={() => fileInputRef.current.click()}
            aria-label="Add photo"
          >
            +
          </button>
        )}
      </div>

      {/* Pending upload preview */}
      {selectedImages.length > 0 && (
        <div className="upload-preview">
          <div className="preview-images-row">
            {selectedImages.map((file, index) => (
              <img
                key={index}
                src={URL.createObjectURL(file)}
                alt=""
                className="preview-image"
              />
            ))}
          </div>
          <button className="upload-btn" onClick={uploadImages}>
            Save photos
          </button>
        </div>
      )}

      <input
        type="file"
        multiple
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleSelectImages}
      />
    </div>
  );
}

export default HouseImages;
