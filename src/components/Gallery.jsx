import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Loader2, Download } from 'lucide-react';
import '../styles/Gallery.css';

function Gallery({ onBack }) {
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('technology');
  const [selectedImg, setSelectedImg] = useState(null);

  const ACCESS_KEY = process.env.REACT_APP_UNSPLASH_ACCESS_KEY;

  const fetchImages = useCallback(async (query, pageNum = 1) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.unsplash.com/search/photos?query=${query}&per_page=15&page=${pageNum}&client_id=${ACCESS_KEY}`
      );
      const data = await response.json();
      setImages(prev => {
        return pageNum === 1 ? data.results : [...prev, ...data.results];
      });
    } catch  (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [ACCESS_KEY]);

  useEffect(() => {
    const delayDebounceFun = setTimeout(() => {
      fetchImages(search || 'technology');
    }, 1000);
    return () => clearTimeout(delayDebounceFun);
  }, [search, fetchImages]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(search || 'technology', nextPage);
  };

  const downloadImage = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobURL = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href =  blobURL;
      link.download = `${filename}.jpg`;
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(blobURL);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className='gallery-app'
    >
      <div className='gallery-header'>
        <span className='header-text'> PIXEL VAULT </span>
        <div className='gallery-controls'>
          <div className='search-wrapper'>
            <Search size={14} />
            <input
              placeholder='Search Unsplash...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <X className='close-icon' onClick={onBack} />
        </div>
      </div>

      {loading ? (
        <div className='gallery-loader'>
          <Loader2 className='spinner' />
          <p> Fetching assets... </p>
        </div>
      ) : (
        <div className='image-container'>
          <AnimatePresence>
            {images.map((img) => (
              <motion.div
                layout
                key={img.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.03, zIndex: 10 }}
                className='image-card'
                onClick={() => setSelectedImg(img)}
              >
                <img src={img.urls.small} alt={img.alt_description} />
                <div className='image-overlay'>
                  <span className='user-tag'> @{img.user.username} </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && images.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="load-more-container"
        >
          <button className="load-more-btn" onClick={handleLoadMore}>
              Load More Images
          </button>
        </motion.div>
      )}

      <AnimatePresence>
        {selectedImg && (
          <motion.div
            className='light-box'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImg(null)}
          >

            <button
              className='download-btn'
              onClick={(e) => {
                e.stopPropagation()
                downloadImage(selectedImg.urls.full, `pixel-vault-${selectedImg.id}`);
              }}
            >
              FETCH ASSET
              <Download size={16} style={{ marginLeft: '8px '}} />
            </button>

            <motion.img
              initial={{ y: 50, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              layoutId={selectedImg.id}
              src={selectedImg.urls.regular}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Gallery;
