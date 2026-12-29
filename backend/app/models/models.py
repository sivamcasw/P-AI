from sqlalchemy import DECIMAL, Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.session import Base


class Role(Base):
    __tablename__ = "Roles"

    RoleId = Column(Integer, primary_key=True)
    RoleName = Column(String(50), unique=True, nullable=False)

    users = relationship("User", back_populates="role")


class User(Base):
    __tablename__ = "Users"

    UserId = Column(Integer, primary_key=True)
    Username = Column(String(100), unique=True, nullable=False)
    PasswordHash = Column(String(255), nullable=False)
    Email = Column(String(255), unique=True, nullable=False)
    PhoneNumber = Column(String(20))
    Status = Column(String(20), nullable=False, default="Active")
    RoleId = Column(Integer, ForeignKey("Roles.RoleId"), nullable=False)
    CreatedAt = Column(DateTime, server_default=func.sysutcdatetime())
    UpdatedAt = Column(DateTime, server_default=func.sysutcdatetime())

    role = relationship("Role", back_populates="users")


class Course(Base):
    __tablename__ = "Courses"

    CourseId = Column(Integer, primary_key=True)
    CourseName = Column(String(200), nullable=False)
    Description = Column(String)
    Duration = Column(String(50))
    Fee = Column(DECIMAL(10, 2))
    SyllabusPath = Column(String(500))
    CreatedBy = Column(Integer, ForeignKey("Users.UserId"), nullable=False)
    CreatedAt = Column(DateTime, server_default=func.sysutcdatetime())
    UpdatedAt = Column(DateTime, server_default=func.sysutcdatetime())

    batches = relationship("Batch", back_populates="course")


class Batch(Base):
    __tablename__ = "Batches"

    BatchId = Column(Integer, primary_key=True)
    CourseId = Column(Integer, ForeignKey("Courses.CourseId"), nullable=False)
    BatchName = Column(String(100), nullable=False)
    StartTime = Column(DateTime, nullable=False)
    EndTime = Column(DateTime)
    Status = Column(String(20), nullable=False, default="Scheduled")
    CreatedAt = Column(DateTime, server_default=func.sysutcdatetime())

    course = relationship("Course", back_populates="batches")
    enrollments = relationship("Enrollment", back_populates="batch")


class Enrollment(Base):
    __tablename__ = "Enrollments"

    EnrollmentId = Column(Integer, primary_key=True)
    UserId = Column(Integer, ForeignKey("Users.UserId"), nullable=False)
    BatchId = Column(Integer, ForeignKey("Batches.BatchId"), nullable=False)
    EnrolledAt = Column(DateTime, server_default=func.sysutcdatetime())
    Status = Column(String(20), nullable=False, default="Enrolled")

    batch = relationship("Batch", back_populates="enrollments")


class Membership(Base):
    __tablename__ = "Memberships"

    MembershipId = Column(Integer, primary_key=True)
    UserId = Column(Integer, ForeignKey("Users.UserId"), nullable=False)
    ManagedBy = Column(Integer, ForeignKey("Users.UserId"), nullable=False)
    MembershipType = Column(String(50), nullable=False, default="Standard")
    StartDate = Column(DateTime, server_default=func.sysutcdatetime())
    EndDate = Column(DateTime)
    Status = Column(String(20), nullable=False, default="Active")
