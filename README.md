# Elyx Hackathon 2025 - Member Journey Visualizer

This project is a solution for the Elyx Hackathon 2025. It features an AI-powered pipeline to generate a realistic 8-month conversation log for a member and a React-based web application to visualize that member's health journey.

The core feature of the application is its ability to track back and display the specific conversations that led to key health decisions, directly addressing the main challenge of the problem statement.
How to Run This Project

There are two main parts to this project: the Backend (for generating data) and the Frontend (for visualizing it).

# Part 1: Backend - Data Generation

# This script uses the Gemini API to generate the conversations.json file needed by the frontend.

1. Navigate to the backend folder:

    cd backend

2. Create and activate a Python virtual environment:

    # Create the environment
    python3 -m venv venv

    # Activate on macOS/Linux
    source venv/bin/activate

    # Activate on Windows
    .\venv\Scripts\activate

3. Install the required Python packages:

    pip install -r requirements.txt

    # (Note: You may need to create a requirements.txt file by running pip freeze > requirements.txt)

4. Run the generation script:

    python generate_log.py

# This will create/update the conversations.json file in the ../elyx-visualizer/public/ directory. This may take a few minutes to complete.

# Part 2: Frontend - Visualization App

This is the React web application that displays the generated data.

1. Navigate to the frontend folder:

    cd elyx-visualizer

2. Install the necessary npm packages:

    npm install

3. Start the development server:

    npm run dev

4. View the application:
# Open your web browser and go to the local URL provided (usually http://localhost:5173).