# ASL-Interpreter
The ASL to Text Interpreter is an accessibility application designed to act as a bridge between the deaf or hard-of-hearing community and the hearing world. It functions as a real-time translator, converting visual American Sign Language (ASL) gestures into digital text and spoken audio.

**The Problem & Solution**

The Challenge: Deaf and hard-of-hearing individuals often face significant communication barriers when interacting with people who do not know sign language.

The Fix: This app eliminates that barrier by using computer vision to "read" hand signs and instantly translate them into a format that anyone can understand (text or speech).

**How It Works (System Workflow)**

The application operates in three distinct technological stages:

Feature Extraction (The "Eyes"):
 Using the device's camera, the system detects the user's hand and maps it out digitally. It specifically tracks the exact coordinates of 21 distinct points (landmarks) on the hand (such as fingertips and knuckles) to understand the hand's shape and orientation.

Classification (The "Brain"):
 The coordinates of these 21 points are fed into a machine learning model, such as a K-Nearest Neighbors (KNN) algorithm or a Neural Network. This model compares the current hand shape against a database of the ASL alphabet to determine which letter is being signed.

Output (The "Voice"):
 Once the model identifies the letter, the app executes two actions:
  Visual: It prints the letter as text on the screen.
  Auditory: It utilizes a Text-to-Speech engine to speak the letter out loud, facilitating natural, two-way conversation.

---

## ⚠️ Security / API Keys

This project connects to an external Gemini / Gen AI service. Do NOT expose your API keys in client-side code or commit them to the repository. Keep secrets server-side (or in environment variables accessible only to the server), and use a small server-side proxy / endpoint for any model calls that require a key.

For local development you can use environment variables, and keep them out of source control by adding them to `.env` and ensuring `.env` is ignored by Git.

Example (server-side):

1. Store your API key in an env var or secure secret store.
2. Create a server endpoint that calls Gemini using the key.
3. The client (browser) calls your endpoint without the key.

This keeps keys safe and prevents exposure in production builds or public repos.