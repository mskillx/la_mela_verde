from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import appointments, auth, services

app = FastAPI(
    title="La Mela Verde — Dog Spa & Training API",
    description="Appointment booking and admin management for La Mela Verde.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to your domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(services.router)
app.include_router(appointments.router)


@app.get("/health", tags=["system"])
def health_check():
    return {"status": "healthy"}


@app.get("/", tags=["system"])
def root():
    return {"message": "La Mela Verde API is running 🐾"}
