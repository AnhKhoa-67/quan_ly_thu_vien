from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models
from routers import auth, users, readers, books, borrow

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Library Management API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development, allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Library Management API"}

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(readers.router)
app.include_router(books.router)
app.include_router(borrow.router)
