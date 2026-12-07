# Quick Start Guide - Adding Photo Galleries

## 5 Minutes to Your First Gallery

### Step 1: Prepare Your Images
1. Place your image files in a folder (e.g., `galleries/my-event-photos/`)
2. Supported formats: JPG, PNG, GIF, WebP
3. Smaller file sizes = faster loading!

### Step 2: Get Your Thumbnail
1. Choose one image to use as the thumbnail (shows on gallery card)
2. Place it with your other images
3. Note the file path (e.g., `my-event-photos/thumbnail.jpg`)

### Step 3: Edit the Configuration
Open `galleries-config.json` and add your gallery:

```json
{
  "galleries": [
    {
      "title": "My Event Photos",
      "description": "Photos from the flying event on June 15, 2024",
      "isExternal": false,
      "thumbnailUrl": "my-event-photos/thumbnail.jpg",
      "media": [
        {
          "src": "my-event-photos/photo1.jpg",
          "alt": "First photo description",
          "type": "image"
        },
        {
          "src": "my-event-photos/photo2.jpg",
          "alt": "Second photo description",
          "type": "image"
        }
      ]
    }
  ]
}
```

### Step 4: Done!
Your gallery will appear on the galleries page automatically. No other files to edit!

---

## Common Tasks

### Add More Photos to Existing Gallery
1. Upload images to the gallery folder
2. With [Node.js](https://nodejs.org/) installed, run this from the repository root, replacing the folder and title with your own:
   ```powershell
   node html\galleries\update-gallery.js "my-event-photos" "My Event Photos"
   ```
3. Review the generated alt text in `galleries-config.json`, then refresh the page

The gallery must already exist in the configuration, and the folder must be inside `galleries/`. The script adds JPG, JPEG, PNG, GIF, WebP, and SVG files directly in that folder, including the thumbnail if it is there. It preserves existing media and does not add duplicates or remove entries for deleted files. Run it again whenever you add photos.

You can still add entries to the `media` array manually if you prefer.

### Add External Link Gallery
```json
{
  "title": "Photos on Facebook",
  "description": "View more photos on our Facebook album",
  "isExternal": true,
  "url": "https://www.facebook.com/circlemasters/photos",
  "thumbnailUrl": "social-icons/facebook-thumbnail.jpg"
}
```

### Enable Autoplay
```json
"options": {
  "autoplay": true,
  "autoplayDelay": 4000
}
```

### Quick Reference - File Structure
```
galleries/
├── galleries.html
├── galleries-config.json  ← EDIT THIS FILE
├── gallery.css
├── gallery.js
├── my-event-photos/       ← Create folder for each gallery
│   ├── thumbnail.jpg
│   ├── photo1.jpg
│   ├── photo2.jpg
│   └── ...
└── other-event/           ← Another gallery folder
    ├── thumbnail.jpg
    └── ...
```

### Get Help
1. Read the full README.md in this folder
2. Check the example in galleries-config.json
3. Look at existing gallery entries for reference

### Tips
✓ Use descriptive alt text (helps accessibility and search engines)
✓ Keep image filenames simple (use hyphens, not spaces)
✓ Place all images in organized folders
✓ Smaller images = faster loading
✓ Provide good thumbnails - they're the first thing people see!
