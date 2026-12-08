// Gallery Manager Script

class GalleryManager {
  constructor() {
    this.currentSlideIndex = 0;
    this.autoplayTimeout = null;
    this.autoplayEnabled = false;
  }

  /**
   * Initialize a slideshow container with media files
   * @param {string} containerId - ID of the slideshow container
   * @param {Array} mediaItems - Array of objects with {src, alt, type} (type: 'image' or 'video')
   * @param {Object} options - Configuration options
   */
  initSlideshow(containerId, mediaItems, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const autoplay = options.autoplay || false;
    const autoplayDelay = options.autoplayDelay || 5000;
    const showCounter = options.showCounter !== false;
    const showDots = options.showDots !== false;

    this.currentSlideIndex = 0;
    this.autoplayEnabled = autoplay;
    this.containerId = containerId;
    this.mediaItems = mediaItems;
    this.autoplayDelay = autoplayDelay;

    // Create slides
    const slidesHtml = mediaItems.map((item, index) => {
      let content = '';
      if (item.type === 'video') {
        content = `<video controls><source src="${item.src}" type="video/mp4">Your browser does not support the video tag.</video>`;
      } else {
        content = `<img src="${item.src}" alt="${item.alt || 'Gallery image'}">`;
      }
      return `<div class="slideshow-slide">${content}</div>`;
    }).join('');

    // Create dots
    let dotsHtml = '';
    if (showDots && mediaItems.length > 1) {
      dotsHtml = `<div class="slideshow-dots">
        ${mediaItems.map((_, i) => `<span class="dot" onclick="galleryManager.currentSlideIndex = ${i}; galleryManager.showSlide(${i}, '${containerId}')"></span>`).join('')}
      </div>`;
    }

    // Create counter
    const counterHtml = showCounter && mediaItems.length > 1 
      ? `<div class="slideshow-counter"><span id="${containerId}-current">1</span> / <span id="${containerId}-total">${mediaItems.length}</span></div>`
      : '';

    // Create controls
    const controlsHtml = mediaItems.length > 1 ? `
      <div class="slideshow-controls">
        <button class="slideshow-btn" onclick="galleryManager.changeSlide(-1, '${containerId}')">← Previous</button>
        <button class="slideshow-btn" id="${containerId}-autoplay" onclick="galleryManager.toggleAutoplay('${containerId}')">
          ${autoplay ? 'Pause' : 'Play'}
        </button>
        <button class="slideshow-btn" onclick="galleryManager.changeSlide(1, '${containerId}')">Next →</button>
      </div>
    ` : '';

    // Insert content
    container.innerHTML = slidesHtml + counterHtml + dotsHtml + controlsHtml;

    // Show first slide
    this.showSlide(0, containerId);

    // Start autoplay if enabled
    if (autoplay) {
      this.startAutoplay(containerId);
    }

    // Keyboard navigation
    document.addEventListener('keydown', (e) => this.handleKeyboard(e, containerId));
  }

  /**
   * Show a specific slide
   * @param {number} index - Slide index
   * @param {string} containerId - Container ID
   */
  showSlide(index, containerId) {
    const container = document.getElementById(containerId);
    const slides = container.querySelectorAll('.slideshow-slide');
    const dots = container.querySelectorAll('.dot');

    if (slides.length === 0) return;

    // Wrap index
    index = (index + slides.length) % slides.length;
    this.currentSlideIndex = index;

    // Update slides
    slides.forEach(slide => slide.classList.remove('active'));
    slides[index].classList.add('active');

    // Update dots
    dots.forEach(dot => dot.classList.remove('active'));
    if (dots[index]) dots[index].classList.add('active');

    // Update counter
    const counter = document.getElementById(`${containerId}-current`);
    if (counter) counter.textContent = index + 1;
  }

  /**
   * Change to next or previous slide
   * @param {number} direction - 1 for next, -1 for previous
   * @param {string} containerId - Container ID
   */
  changeSlide(direction, containerId) {
    this.currentSlideIndex += direction;
    this.showSlide(this.currentSlideIndex, containerId);
    
    // Reset autoplay timer
    if (this.autoplayEnabled) {
      this.stopAutoplay(containerId);
      this.startAutoplay(containerId);
    }
  }

  /**
   * Toggle autoplay
   * @param {string} containerId - Container ID
   */
  toggleAutoplay(containerId) {
    if (this.autoplayEnabled) {
      this.stopAutoplay(containerId);
      this.autoplayEnabled = false;
      const btn = document.getElementById(`${containerId}-autoplay`);
      if (btn) btn.textContent = 'Play';
    } else {
      this.autoplayEnabled = true;
      this.startAutoplay(containerId);
      const btn = document.getElementById(`${containerId}-autoplay`);
      if (btn) btn.textContent = 'Pause';
    }
  }

  /**
   * Start autoplay
   * @param {string} containerId - Container ID
   */
  startAutoplay(containerId) {
    this.autoplayTimeout = setInterval(() => {
      this.changeSlide(1, containerId);
    }, this.autoplayDelay);
  }

  /**
   * Stop autoplay
   * @param {string} containerId - Container ID
   */
  stopAutoplay(containerId) {
    if (this.autoplayTimeout) {
      clearInterval(this.autoplayTimeout);
      this.autoplayTimeout = null;
    }
  }

  /**
   * Handle keyboard navigation
   * @param {KeyboardEvent} event - Keyboard event
   * @param {string} containerId - Container ID
   */
  handleKeyboard(event, containerId) {
    if (event.key === 'ArrowLeft') {
      this.changeSlide(-1, containerId);
    } else if (event.key === 'ArrowRight') {
      this.changeSlide(1, containerId);
    }
  }

  /**
   * Load gallery configuration from JSON
   * @param {string} configUrl - URL to gallery config JSON
   * @param {string} containerId - Container ID for galleries grid
   */
  loadGalleries(configUrl, containerId) {
    fetch(configUrl)
      .then(response => response.json())
      .then(config => {
        const configBaseUrl = new URL(configUrl, window.location.href);
        const galleriesBaseUrl = new URL('./', configBaseUrl);

        config.galleries.forEach(gallery => {
          if (gallery.thumbnailUrl && !/^https?:\/\//i.test(gallery.thumbnailUrl)) {
            gallery.thumbnailUrl = new URL(gallery.thumbnailUrl, galleriesBaseUrl).href;
          }
          if (gallery.url && !/^https?:\/\//i.test(gallery.url)) {
            gallery.url = new URL(gallery.url, galleriesBaseUrl).href;
          }
          if (gallery.media) {
            gallery.media.forEach(item => {
              if (!/^https?:\/\//i.test(item.src)) {
                item.src = new URL(item.src, galleriesBaseUrl).href;
              }
            });
          }
        });

        this.renderGalleries(config, containerId);
      })
      .catch(error => console.error('Error loading galleries:', error));
  }

  /**
   * Render galleries from configuration
   * @param {Object} config - Configuration object with galleries array
   * @param {string} containerId - Container ID for galleries grid
   */
  renderGalleries(config, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const galleriesHtml = config.galleries.map((gallery, index) => {
      const thumbnailUrl = gallery.thumbnailUrl || (gallery.isExternal ? gallery.url : '');
      const galleryId = `gallery-${index}`;
      
      if (gallery.isExternal) {
        // External link gallery
        return `
          <div class="gallery-card">
            ${thumbnailUrl ? `<img src="${thumbnailUrl}" alt="${gallery.title}" class="gallery-thumbnail">` : ''}
            <div class="gallery-info">
              <div class="gallery-title">${gallery.title}</div>
              <div class="gallery-description">${gallery.description}</div>
              <a href="${gallery.url}" class="gallery-link" target="_blank">View Gallery →</a>
            </div>
          </div>
        `;
      } else {
        // Local gallery with slideshow
        return `
          <div class="gallery-card" onclick="galleryManager.openGalleryModal('${galleryId}')">
            ${thumbnailUrl ? `<img src="${thumbnailUrl}" alt="${gallery.title}" class="gallery-thumbnail">` : ''}
            <div class="gallery-info">
              <div class="gallery-title">${gallery.title}</div>
              <div class="gallery-description">${gallery.description}</div>
              <div class="gallery-link">Open Slideshow →</div>
            </div>
          </div>
        `;
      }
    }).join('');

    container.innerHTML = galleriesHtml;

    // Create modals for local galleries
    config.galleries.forEach((gallery, index) => {
      if (!gallery.isExternal) {
        this.createGalleryModal(`gallery-${index}`, gallery);
      }
    });
  }

  /**
   * Create a modal for a gallery
   * @param {string} galleryId - Gallery ID
   * @param {Object} gallery - Gallery configuration
   */
  createGalleryModal(galleryId, gallery) {
    const modal = document.createElement('div');
    modal.id = `${galleryId}-modal`;
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <span class="modal-close" onclick="galleryManager.closeGalleryModal('${galleryId}')">&times;</span>
        <div style="padding: 20px;">
          <h2>${gallery.title}</h2>
          <p>${gallery.description}</p>
          <div id="${galleryId}" class="slideshow-container"></div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);

    // Initialize slideshow in modal
    this.initSlideshow(galleryId, gallery.media, gallery.options);
  }

  /**
   * Open a gallery modal
   * @param {string} galleryId - Gallery ID
   */
  openGalleryModal(galleryId) {
    const modal = document.getElementById(`${galleryId}-modal`);
    if (modal) {
      modal.classList.add('active');
    }
  }

  /**
   * Close a gallery modal
   * @param {string} galleryId - Gallery ID
   */
  closeGalleryModal(galleryId) {
    const modal = document.getElementById(`${galleryId}-modal`);
    if (modal) {
      modal.classList.remove('active');
      // Stop autoplay when closing
      this.stopAutoplay(galleryId);
    }
  }

  /**
   * Close modal when clicking outside of it
   * @param {Event} event - Click event
   */
  handleOutsideClick(event) {
    if (event.target.classList.contains('modal')) {
      const galleryId = event.target.id.replace('-modal', '');
      this.closeGalleryModal(galleryId);
    }
  }
}

// Global instance
const galleryManager = new GalleryManager();

// Close modal when clicking outside
document.addEventListener('click', (e) => galleryManager.handleOutsideClick(e));
