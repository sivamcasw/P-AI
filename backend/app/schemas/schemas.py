from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserRegister(BaseModel):
    username: str
    password: str
    confirm_password: str
    email: EmailStr
    phone_number: str | None = None
    role_name: str = "User"  # SuperAdmin | Admin | User

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v, info):
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("passwords do not match")
        return v


class UserOut(BaseModel):
    user_id: int
    username: str
    email: str
    phone_number: str | None
    status: str
    role_name: str

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class CourseCreate(BaseModel):
    course_name: str
    description: str | None = None
    duration: str | None = None
    fee: float | None = None


class CourseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    course_id: int = Field(validation_alias="CourseId")
    course_name: str = Field(validation_alias="CourseName")
    description: str | None = Field(validation_alias="Description")
    duration: str | None = Field(validation_alias="Duration")
    fee: float | None = Field(validation_alias="Fee")
    syllabus_path: str | None = Field(validation_alias="SyllabusPath")


class BatchCreate(BaseModel):
    course_id: int
    batch_name: str
    start_time: datetime
    end_time: datetime | None = None


class BatchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    batch_id: int = Field(validation_alias="BatchId")
    course_id: int = Field(validation_alias="CourseId")
    batch_name: str = Field(validation_alias="BatchName")
    start_time: datetime = Field(validation_alias="StartTime")
    end_time: datetime | None = Field(validation_alias="EndTime")
    status: str = Field(validation_alias="Status")


class EnrollmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    enrollment_id: int = Field(validation_alias="EnrollmentId")
    user_id: int = Field(validation_alias="UserId")
    batch_id: int = Field(validation_alias="BatchId")
    enrolled_at: datetime = Field(validation_alias="EnrolledAt")
    status: str = Field(validation_alias="Status")
