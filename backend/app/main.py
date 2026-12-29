from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, batches, courses, enrollments, memberships

app = FastAPI(title="P-AI Academy API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(batches.router)
app.include_router(memberships.router)
app.include_router(enrollments.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
