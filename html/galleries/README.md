# Photo Gallery System Documentation

## Overview

The Photo Gallery System is a lightweight, responsive solution for displaying photo galleries on the Circle Masters website. It supports:

- **Local Galleries**: Photo galleries with built-in slideshows
- **External Links**: Links to external photo galleries or albums
- **Multiple Media Types**: Images and videos
- **Autoplay**: Optional automatic slideshow progression
- **Keyboard Navigation**: Arrow keys to navigate slides
- **Mobile Responsive**: Works on all device sizes

## File Structure

```
galleries/
├── galleries.html           # Main galleries page
├── gallery.css              # Styling for galleries and slideshows
├── gallery.js               # Gallery manager JavaScript
├── update-gallery.js        # Add image files to an existing gallery
├── galleries-config.json    # Gallery configuration (edit this!)
├── README.md               # This file
└── sample-images/          # Folder for your images (create as needed)
    ├── flying-event-1.jpg
    ├── flying-event-2.jpg
    └── [more images...]
```

## Configuration

Edit `galleries-config.json` to add, remove, or modify galleries.

### Configuration Structure

```json
{
  "galleries": [
    {
      "title": "Gallery Title",
      "description": "A brief description of this gallery",
      "isExternal": false,
      "thumbnailUrl": "path/to/thumbnail.jpg",
      "media": [
        {
          "src": "path/to/image.jpg",
          "alt": "Image description",
          "type": "image"
        },
        {
          "src": "path/to/video.mp4",
          "alt": "Video description",
          "type": "video"
        }
      ],
      "options": {
        "autoplay": false,
        "autoplayDelay": 5000,
        "showCounter": true,
        "showDots": true
      }
    }
  ]
}
```

### Configuration Fields

#### Gallery Object
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Gallery title displayed to users |
| `description` | string | Yes | Gallery description shown on the gallery card |
| `isExternal` | boolean | Yes | `true` for external links, `false` for local slideshows |
| `thumbnailUrl` | string | No | URL to thumbnail image for the gallery card |
| `media` | array | Yes (if !isExternal) | Array of media objects for the slideshow |
| `url` | string | Yes (if isExternal) | URL to external gallery or website |
| `options` | object | No | Slideshow configuration options |

#### Media Object
| Field | Type | Description |
|-------|------|-------------|
| `src` | string | Path to the image or video file |
| `alt` | string | Alternative text for accessibility |
| `type` | string | `"image"` or `"video"` |

#### Options Object
| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `autoplay` | boolean | false | Automatically start slideshow |
| `autoplayDelay` | number | 5000 | Milliseconds between slides (5 seconds) |
| `showCounter` | boolean | true | Show "X / Y" slide counter |
| `showDots` | boolean | true | Show dot navigation indicators |

## Examples

### Example 1: Local Gallery with Images Only

```json
{
  "title": "2024 Club Fly-In",
  "description": "Best photos from our annual fly-in event",
  "isExternal": false,
  "thumbnailUrl": "sample-images/flyin-thumbnail.jpg",
  "media": [
    {
      "src": "sample-images/flyin-1.jpg",
      "alt": "Runway view",
      "type": "image"
    },
    {
      "src": "sample-images/flyin-2.jpg",
      "alt": "Aircraft lineup",
      "type": "image"
    },
    {
      "src": "sample-images/flyin-3.jpg",
      "alt": "Pilots meeting",
      "type": "image"
    }
  ],
  "options": {
    "autoplay": false,
    "showCounter": true,
    "showDots": true
  }
}
```

### Example 2: Gallery with Autoplay

```json
{
  "title": "Model of the Month",
  "description": "Featured model builds from our members",
  "isExternal": false,
  "media": [
    {
      "src": "sample-images/model-jan.jpg",
      "alt": "January model",
      "type": "image"
    },
    {
      "src": "sample-images/model-feb.jpg",
      "alt": "February model",
      "type": "image"
    }
  ],
  "options": {
    "autoplay": true,
    "autoplayDelay": 3000
  }
}
```

### Example 3: External Link

```json
{
  "title": "Official Club Photos on Flickr",
  "description": "Complete photo archive on Flickr - click to view",
  "isExternal": true,
  "url": "https://www.flickr.com/photos/circlemasters",
  "thumbnailUrl": "sample-images/flickr-logo.jpg"
}
```

### Example 4: Mixed Media (Images and Videos)

```json
{
  "title": "Flying Techniques Tutorial",
  "description": "Learn advanced control-line flying techniques",
  "isExternal": false,
  "media": [
    {
      "src": "sample-images/technique-1.jpg",
      "alt": "Wing position",
      "type": "image"
    },
    {
      "src": "sample-videos/flying-demo.mp4",
      "alt": "Demonstration video",
      "type": "video"
    },
    {
      "src": "sample-images/technique-2.jpg",
      "alt": "Correct form",
      "type": "image"
    }
  ]
}
```

## Usage

### Adding Images

1. Create a folder inside `galleries/` for your images (e.g., `sample-images/`)
2. Upload your image files to this folder
3. Add the gallery to `galleries-config.json`, then add image paths manually or run the script below

With [Node.js](https://nodejs.org/) installed, run this from the repository root:

```powershell
node html\galleries\update-gallery.js "sample-images" "2024 Club Fly-In"
```

Replace the folder name and title with your own. The folder must be inside `galleries/`, and the title must match exactly one existing local gallery with a `media` array. The script adds supported images directly in the folder (including any thumbnail), leaving existing media unchanged. It does not remove entries for deleted files; rerunning it adds only missing files. Review the filename-based alt text and make it descriptive.

### File Paths

- **Absolute paths**: Start with `/` (e.g., `/galleries/images/photo.jpg`)
- **Relative paths**: Relative to the galleries folder (e.g., `sample-images/photo.jpg`)

### Supported Image Formats

- JPEG/JPG
- PNG
- GIF
- WebP
- SVG

### Supported Video Formats

- MP4 (H.264 video codec)
- WebM
- OGG

## Features

### Slideshow Controls

Users can interact with slideshows using:

- **Previous/Next Buttons**: Navigate to previous or next slide
- **Dot Indicators**: Click any dot to jump to that slide
- **Keyboard Navigation**: Use arrow keys (← →) to navigate
- **Play/Pause Button**: Start or stop autoplay
- **Counter**: View current slide number

### Responsive Design

- Galleries adapt to mobile, tablet, and desktop screens
- Touch-friendly button sizes on mobile
- Images scale proportionally
- Modal windows center on screen

### Accessibility

- Semantic HTML structure
- Alt text for all images
- Keyboard navigation support
- Color contrast meets WCAG standards

## JavaScript API

If you need programmatic control, the `GalleryManager` class provides methods:

```javascript
// Initialize a slideshow
galleryManager.initSlideshow(containerId, mediaItems, options);

// Show a specific slide
galleryManager.showSlide(index, containerId);

// Change slide
galleryManager.changeSlide(direction, containerId);

// Toggle autoplay
galleryManager.toggleAutoplay(containerId);

// Load galleries from JSON config
galleryManager.loadGalleries(configUrl, containerId);
```

## Troubleshooting

### Images not showing
- Check file paths in `galleries-config.json`
- Ensure image files exist in the correct folder
- Use relative paths for consistency
- Clear browser cache (Ctrl+Shift+Delete)

### Slideshow buttons not working
- Ensure `gallery.js` is loaded (check browser console)
- Verify gallery has multiple media items
- Check browser console for JavaScript errors

### Mobile layout issues
- Gallery is responsive - refresh if page loads incorrectly
- Test in different browsers
- Check that viewport meta tag is in HTML

## Linking to Galleries

Add a link to the galleries page in your navigation:

```html
<li><a href="./galleries/galleries.html">Photo Galleries</a></li>
```

## Tips for Best Results

1. **Optimize Images**: Compress images before uploading to improve load times
2. **Consistent Sizing**: Use images with similar aspect ratios for best appearance
3. **Descriptive Titles**: Use clear, descriptive gallery titles
4. **Good Descriptions**: Write helpful descriptions for accessibility and SEO
5. **Thumbnail Images**: Provide thumbnails that represent the gallery well
6. **Keyboard Support**: Remember users can navigate with arrow keys

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- IE11: Not supported (use modern browsers)

## Support

For questions or issues with the gallery system, refer to this documentation or check the JavaScript console for error messages.
