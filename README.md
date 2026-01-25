# Image Transformation Service

A full-stack application that removes image backgrounds using AI and flips them horizontally. Built with Next.js, TypeScript, and modern best practices.

## Live Demo

🔗 **[View Live Application](https://your-deployment-url.vercel.app)**

## Features

- **Drag & drop upload** with multi-image support (up to 10 images)
- **AI background removal** with automatic fallback between 3 services
- **Horizontal flip** transformation
- **Cloud storage** with Cloudinary
- **Undo delete** with 5-second grace period
- **Responsive design** with smooth animations

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│  Next.js App Router + React + Tailwind CSS + Framer Motion  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Routes                              │
│  POST /api/upload  │  DELETE /api/delete  │  GET /api/images │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
┌─────────────────┐  ┌──────────────┐  ┌──────────────┐
│  ImageService   │  │StorageService│  │  Cloudinary  │
│  ├─ Remove.bg   │  │              │  │   (CDN)      │
│  ├─ PhotoRoom   │  │              │  │              │
│  └─ Slazzer     │  │              │  │              │
│   (fallback)    │  │              │  │              │
└─────────────────┘  └──────────────┘  └──────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS + shadcn/ui |
| Animation | Framer Motion |
| Image Processing | Sharp |
| Background Removal | Remove.bg / PhotoRoom / Slazzer |
| Storage | Cloudinary |
| Validation | Zod |

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── upload/route.ts    # Image upload + processing
│   │   ├── delete/route.ts    # Image deletion
│   │   └── images/route.ts    # List all images
│   ├── page.tsx               # Main UI
│   └── layout.tsx
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── processing-status.tsx  # Upload progress indicator
│   └── undo-toast.tsx         # Delete undo notification
├── hooks/
│   ├── use-image-processing.ts # Image state management
│   └── use-history.ts         # History + undo logic
├── services/
│   ├── image.service.ts       # Background removal + flip
│   └── storage.service.ts     # Cloudinary operations
├── lib/
│   ├── api-response.ts        # Consistent API responses
│   ├── validations.ts         # Zod schemas
│   ├── env.ts                 # Environment validation
│   └── cloudinary.ts          # Cloudinary client
└── types/
    ├── index.ts               # Shared types
    └── api.ts                 # API request/response types
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/image-transform-service.git
cd image-transform-service

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Environment Variables

| Variable | Description | Where to get it |
|----------|-------------|-----------------|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | [cloudinary.com/console](https://cloudinary.com/console) |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Cloudinary Dashboard |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Cloudinary Dashboard |
| `REMOVE_BG_API_KEY` | Remove.bg API key | [remove.bg/api](https://www.remove.bg/api) (50 free credits) |
| `PHOTOROOM_API_KEY` | PhotoRoom API key | [photoroom.com/api](https://www.photoroom.com/api) |
| `SLAZZER_API_KEY` | Slazzer API key | [slazzer.com/api](https://www.slazzer.com/api) |

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Reference

### POST /api/upload

Upload and process an image.

**Request:** `multipart/form-data`
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | File | Yes | Image file (JPEG, PNG, WebP, max 10MB) |
| `service` | string | No | Preferred service: `removebg`, `photoroom`, `slazzer` |

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "url": "https://res.cloudinary.com/.../processed.png",
    "publicId": "image-transform/1234567890-filename",
    "originalUrl": "https://res.cloudinary.com/.../original.png",
    "requestedService": "removebg",
    "usedService": "removebg"
  }
}
```

**Errors:**
| Status | Code | Description |
|--------|------|-------------|
| 400 | `VALIDATION_ERROR` | Invalid input |
| 400 | `FILE_TOO_LARGE` | File exceeds 10MB |
| 400 | `INVALID_FILE_TYPE` | Not JPEG/PNG/WebP |
| 502 | `PROCESSING_FAILED` | All BG removal services failed |

### DELETE /api/delete

Delete a processed image and its original.

**Request:**
```json
{
  "publicId": "image-transform/1234567890-filename"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Image deleted successfully"
  }
}
```

### GET /api/images

List all processed images.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "images": [
      {
        "id": "1234567890-filename",
        "processedUrl": "https://...",
        "processedPublicId": "image-transform/...",
        "originalUrl": "https://...",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

## Key Design Decisions

### Service Fallback Pattern
The background removal uses a fallback chain (Remove.bg → PhotoRoom → Slazzer) to ensure reliability. If one service is down or rate-limited, the next is automatically tried.

### Undo Delete
Deletes have a 5-second grace period. The UI updates immediately (optimistic update), but the actual deletion is delayed, allowing users to undo.

### Type Safety
All API endpoints have typed request/response interfaces. Environment variables are validated at startup using Zod.

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy

### Other Platforms

The app can be deployed anywhere that supports Next.js:
- AWS Amplify
- Railway
- Render

## License

MIT
