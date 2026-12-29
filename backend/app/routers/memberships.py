from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.session import get_db
from app.models.models import Membership, User
from app.schemas.schemas import UserOut

router = APIRouter(prefix="/api/memberships", tags=["memberships"])


@router.get("/users", response_model=list[UserOut])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Admin", "SuperAdmin")),
):
    users = db.query(User).all()
    return [
        UserOut(
            user_id=u.UserId,
            username=u.Username,
            email=u.Email,
            phone_number=u.PhoneNumber,
            status=u.Status,
            role_name=u.role.RoleName,
        )
        for u in users
    ]


@router.patch("/users/{user_id}/status")
def update_user_status(
    user_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Admin", "SuperAdmin")),
):
    user = db.query(User).filter(User.UserId == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if status not in {"Active", "Inactive", "Pending"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    user.Status = status
    db.commit()
    return {"user_id": user_id, "status": status}
