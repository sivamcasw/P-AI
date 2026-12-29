from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.session import get_db
from app.models.models import Batch, Enrollment, User
from app.schemas.schemas import EnrollmentOut

router = APIRouter(prefix="/api/enrollments", tags=["enrollments"])


@router.post("", response_model=EnrollmentOut, status_code=201)
def enroll(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    batch = db.query(Batch).filter(Batch.BatchId == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    enrollment = Enrollment(UserId=current_user.UserId, BatchId=batch_id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


@router.get("", response_model=list[EnrollmentOut])
def view_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Admin", "SuperAdmin")),
):
    return db.query(Enrollment).all()
