from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.session import get_db
from app.models.models import Batch, Course, User
from app.schemas.schemas import BatchCreate, BatchOut

router = APIRouter(prefix="/api/batches", tags=["batches"])


@router.post("", response_model=BatchOut, status_code=201)
def create_batch(
    payload: BatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Admin", "SuperAdmin")),
):
    course = db.query(Course).filter(Course.CourseId == payload.course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    batch = Batch(
        CourseId=payload.course_id,
        BatchName=payload.batch_name,
        StartTime=payload.start_time,
        EndTime=payload.end_time,
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return batch


@router.get("", response_model=list[BatchOut])
def list_batches(db: Session = Depends(get_db)):
    return db.query(Batch).all()
