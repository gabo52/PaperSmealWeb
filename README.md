# Pap Smear Analyzer

Web prototype to analyze Pap smear images: upload an image, crop the region of interest, run an object detector and get the annotated image with statistics per class.

> **Status: prototype.** The detector uses the base YOLOv8n weights, which were **not trained on cytology images**. The app shows the full flow from image to results, but its detections have no clinical meaning.

## Features

- Upload an image and crop the area to analyze.
- Run detection and see the annotated image.
- Table with the object count and average confidence per class.
- History of previous analyses, saved in the browser.

## How it works

```mermaid
flowchart LR
  A[Browser<br/>upload + crop] --> B[Next.js<br/>server action]
  B -->|POST /analyze| C[Flask]
  C --> D[YOLOv8n<br/>Ultralytics]
  D --> C
  C -->|annotated image + stats| B
  B --> A
```

## Stack

- **Web:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, react-easy-crop
- **Server:** Flask, Ultralytics YOLOv8, OpenCV

## Run it locally

You need Python and Node.js.

**Server** (http://localhost:5000):

```bash
cd server
python -m venv .venv
.venv\Scripts\activate        # Linux / macOS: source .venv/bin/activate
pip install flask ultralytics opencv-python numpy
python app.py
```

**Web app** (http://localhost:9002):

```bash
cd web
npm install
npm run dev
```

## Use your own model

Replace the weights file in `server/app.py`:

```python
model = YOLO('yolov8n.pt')  # path to your trained weights
```

The class names shown in the app come from the model.

## Limitations

- The detector is not trained on cytology data yet.
- The web app calls the server at a fixed address (`localhost:5000`), so it only runs locally.
- The project started from a Firebase Studio template and still includes Genkit, but the current analysis does not use it.
