from flask import Flask, render_template, jsonify, request
import base64

app = Flask(__name__)

# Optional AI computer-vision stack. The website remains fully functional without it.
try:
    import cv2
    import numpy as np
    import mediapipe as mp
    AI_GESTURES_ENABLED = True
    hand_tracker = mp.solutions.hands.Hands(
        static_image_mode=False,
        max_num_hands=1,
        min_detection_confidence=0.60,
        min_tracking_confidence=0.55
    )
except Exception as error:
    AI_GESTURES_ENABLED = False
    hand_tracker = None
    print(f"[Optional AI] Hand tracking disabled: {error}")


@app.get("/")
def index():
    return render_template("index.html", ai_enabled=AI_GESTURES_ENABLED)


@app.get("/api/status")
def status():
    return jsonify({"app": "Cognivexa 2027", "ai_gestures": AI_GESTURES_ENABLED})


@app.post("/api/gesture")
def detect_gesture():
    if not AI_GESTURES_ENABLED:
        return jsonify({
            "available": False,
            "gesture": "disabled",
            "message": "Install the optional AI requirements and run the app in a supported Python environment."
        }), 503

    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"available": True, "error": "Expected a JSON request body."}), 400

    encoded = body.get("frame")
    if not isinstance(encoded, str) or not encoded:
        return jsonify({"available": True, "error": "A base64 image frame is required."}), 400

    if "," in encoded:
        encoded = encoded.split(",", 1)[1]

    try:
        raw = base64.b64decode(encoded)
        image = cv2.imdecode(np.frombuffer(raw, dtype=np.uint8), cv2.IMREAD_COLOR)
        if image is None:
            return jsonify({"available": True, "gesture": "no_hand"})
        result = hand_tracker.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))
        if not result.multi_hand_landmarks:
            return jsonify({"available": True, "gesture": "no_hand"})

        points = result.multi_hand_landmarks[0].landmark
        # Four fingers: tip higher than PIP joint. Thumb uses horizontal separation.
        extended = sum(points[tip].y < points[pip].y
                       for tip, pip in [(8, 6), (12, 10), (16, 14), (20, 18)])
        if abs(points[4].x - points[2].x) > 0.055:
            extended += 1

        gesture = "open_palm" if extended >= 4 else "fist" if extended <= 1 else "other"
        return jsonify({"available": True, "gesture": gesture, "fingers": extended})
    except Exception:
        app.logger.exception("Gesture inference failed")
        return jsonify({
            "available": False,
            "gesture": "error",
            "message": "Gesture inference failed."
        }), 500


if __name__ == "__main__":
    # Use debug=True only for local development.
    app.run(host="127.0.0.1", port=5000, debug=True)
