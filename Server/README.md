# PDF Merger Backend (Flask)

This is the backend server for merging PDF files, designed to work with your React frontend.

## Setup Instructions

### 1. Navigate to the Server Directory
```
cd Server
```

### 2. (Optional) Create a Virtual Environment
```
python -m venv venv
.\venv\Scripts\activate
```

### 3. Install Dependencies
```
pip install -r requirements.txt
```

### 4. Run the Server
```
python server.py
```

The server will start on `http://localhost:5000`.

## API Endpoint

- **POST** `/api/merge`
  - Accepts: Multiple PDF files (form field: `pdfs`)
  - Returns: Merged PDF as a downloadable file

## Notes
- Make sure the backend is running before using the frontend merge feature.
- CORS is enabled for local development.

---

For any issues, ensure Python and pip are installed and up to date.
