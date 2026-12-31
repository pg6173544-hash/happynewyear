# COGNIVEXA INNOVATIONS — NEW YEAR 2027 / ULTIMATE EDITION

A premium interactive celebration website made with Flask, HTML5, Tailwind CSS, custom CSS, JavaScript, GSAP, Three.js, Canvas effects, and optional MediaPipe + NumPy + OpenCV hand-gesture recognition.

## Requirements
- Python 3.10–3.12 for the optional MediaPipe stack (verified with Python 3.12).
- VS Code (recommended).
- Modern Chrome, Edge or Firefox.
- Internet connection for CDN libraries and Google Fonts.
- Webcam only if you want to use gesture control.

## Quick start (Windows / VS Code)
Open this folder in VS Code. Open Terminal and run:

```powershell
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python app.py
```

Open: http://127.0.0.1:5000

Run Flask from the activated virtual environment. A different system Python may not support the optional MediaPipe version.

## Enable optional AI gesture control
Install the AI requirements in the same activated environment:

```powershell
python -m pip install -r requirements-ai.txt
```

Restart Flask. On the page, press **Activate hand gestures** and allow webcam access:
- Open palm = fireworks
- Closed fist = confetti

The camera feed is processed by your local Flask endpoint and is not stored. If MediaPipe is unavailable for your Python version/platform, the rest of the website works normally.

## Main technologies
- Flask: Python web server and API endpoints
- HTML5: semantic page structure
- Tailwind CSS CDN: responsive utility styling
- Custom CSS: visual identity, glass panels, gradients, transitions and responsive layout
- JavaScript: interactions, state, canvas effects and webcam capture
- GSAP: entrance and scroll animations
- Three.js: interactive 3D star field / particle sculpture
- NumPy + OpenCV + MediaPipe: optional hand gesture inference

## Project structure
```text
cognivexa_innovations_2027_ultimate/
├── app.py
├── requirements.txt
├── requirements-ai.txt
├── package.json
├── README.md
├── .gitignore
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        ├── main.js
        └── universe.js
```

## Notes
- Tailwind, GSAP, Three.js and Google Fonts load from public CDNs.
- No database or API key is required.
- This is a local development setup. Before public deployment, turn off Flask debug mode and configure production hosting.
