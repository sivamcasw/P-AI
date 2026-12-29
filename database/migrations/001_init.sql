-- P-AI Academy initial schema
IF DB_ID('P-AI') IS NULL
BEGIN
    CREATE DATABASE [P-AI];
END
GO

USE [P-AI];
GO

CREATE TABLE dbo.Roles (
    RoleId      INT IDENTITY(1,1) PRIMARY KEY,
    RoleName    NVARCHAR(50) NOT NULL UNIQUE
);
GO

INSERT INTO dbo.Roles (RoleName) VALUES ('SuperAdmin'), ('Admin'), ('User');
GO

CREATE TABLE dbo.Users (
    UserId          INT IDENTITY(1,1) PRIMARY KEY,
    Username        NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash    NVARCHAR(255) NOT NULL,
    Email           NVARCHAR(255) NOT NULL UNIQUE,
    PhoneNumber     NVARCHAR(20) NULL,
    Status          NVARCHAR(20) NOT NULL DEFAULT 'Active', -- Active, Inactive, Pending
    RoleId          INT NOT NULL FOREIGN KEY REFERENCES dbo.Roles(RoleId),
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.Courses (
    CourseId        INT IDENTITY(1,1) PRIMARY KEY,
    CourseName      NVARCHAR(200) NOT NULL,
    Description     NVARCHAR(MAX) NULL,
    Duration        NVARCHAR(50) NULL,
    Fee             DECIMAL(10,2) NULL,
    SyllabusPath    NVARCHAR(500) NULL,
    CreatedBy       INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(UserId),
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.Batches (
    BatchId         INT IDENTITY(1,1) PRIMARY KEY,
    CourseId        INT NOT NULL FOREIGN KEY REFERENCES dbo.Courses(CourseId),
    BatchName       NVARCHAR(100) NOT NULL,
    StartTime       DATETIME2 NOT NULL,
    EndTime         DATETIME2 NULL,
    Status          NVARCHAR(20) NOT NULL DEFAULT 'Scheduled', -- Scheduled, Ongoing, Completed, Cancelled
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.Enrollments (
    EnrollmentId    INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(UserId),
    BatchId         INT NOT NULL FOREIGN KEY REFERENCES dbo.Batches(BatchId),
    EnrolledAt      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    Status          NVARCHAR(20) NOT NULL DEFAULT 'Enrolled' -- Enrolled, Completed, Dropped
);
GO

CREATE TABLE dbo.Memberships (
    MembershipId    INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(UserId),
    ManagedBy       INT NOT NULL FOREIGN KEY REFERENCES dbo.Users(UserId),
    MembershipType  NVARCHAR(50) NOT NULL DEFAULT 'Standard',
    StartDate       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    EndDate         DATETIME2 NULL,
    Status          NVARCHAR(20) NOT NULL DEFAULT 'Active'
);
GO
