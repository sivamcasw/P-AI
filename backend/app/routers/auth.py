from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models.models import Role, User
from app.schemas.schemas import Token, UserOut, UserRegister

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    if db.query(User).filter(User.Username == payload.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")
    if db.query(User).filter(User.Email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    role = db.query(Role).filter(Role.RoleName == payload.role_name).first()
    if not role:
        raise HTTPException(status_code=400, detail="Invalid role")

    user = User(
        Username=payload.username,
        PasswordHash=hash_password(payload.password),
        Email=payload.email,
        PhoneNumber=payload.phone_number,
        Status="Active",
        RoleId=role.RoleId,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return UserOut(
        user_id=user.UserId,
        username=user.Username,
        email=user.Email,
        phone_number=user.PhoneNumber,
        status=user.Status,
        role_name=role.RoleName,
    )


@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.Username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.PasswordHash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")
    if user.Status != "Active":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is not active")

    token = create_access_token({"sub": str(user.UserId), "role": user.role.RoleName})
    return Token(access_token=token)
