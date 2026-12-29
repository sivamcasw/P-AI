import os
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import require_roles
from app.db.session import get_db
from app.models.models import Course, User
from app.schemas.schemas import CourseCreate, CourseOut

router = APIRouter(prefix="/api/courses", tags=["courses"])

ALLOWED_SYLLABUS_EXTENSIONS = {".pdf", ".doc", ".docx"}


@router.post("", response_model=CourseOut, status_code=201)
def create_course(
    payload: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Admin", "SuperAdmin")),
):
    course = Course(
        CourseName=payload.course_name,
        Description=payload.description,
        Duration=payload.duration,
        Fee=payload.fee,
        CreatedBy=current_user.UserId,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


@router.get("", response_model=list[CourseOut])
def list_courses(db: Session = Depends(get_db)):
    return db.query(Course).all()


@router.get("/{course_id}", response_model=CourseOut)
def get_course(course_id: int, db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.CourseId == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@router.post("/{course_id}/syllabus", response_model=CourseOut)
def upload_syllabus(
    course_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Admin", "SuperAdmin")),
):
    course = db.query(Course).filter(Course.CourseId == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_SYLLABUS_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF/DOC/DOCX files are allowed")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(settings.UPLOAD_DIR, stored_name)
    with open(dest_path, "wb") as f:
        f.write(file.file.read())

    course.SyllabusPath = dest_path
    db.commit()
    db.refresh(course)
    return course
