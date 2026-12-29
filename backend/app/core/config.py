from urllib.parse import quote_plus

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DB_SERVER: str
    DB_NAME: str
    DB_USER: str
    DB_PASSWORD: str
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    UPLOAD_DIR: str = "./uploads/syllabus"

    @property
    def DATABASE_URL(self) -> str:
        # TCP/IP is disabled on the SQL Server instance; Named Pipes works.
        odbc_str = (
            "DRIVER={ODBC Driver 17 for SQL Server};"
            f"SERVER=np:{self.DB_SERVER};"
            f"DATABASE={self.DB_NAME};"
            f"UID={self.DB_USER};"
            f"PWD={self.DB_PASSWORD}"
        )
        return f"mssql+pyodbc:///?odbc_connect={quote_plus(odbc_str)}"

    class Config:
        env_file = ".env"


settings = Settings()
