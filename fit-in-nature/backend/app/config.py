import os

# AWS RDS database for production
PROD_DB_URL = "mysql+pymysql://admin:FitInNature25%21@fit-in-nature-db.cut0wm0cynk2.us-east-1.rds.amazonaws.com:3306/fit_in_nature"  # pylint: disable=line-too-long

# Local SQLite database for development
LOCAL_DB_URL = "sqlite:///fit_in_nature.db"


class Config:
    # Use local SQLite for development, AWS RDS for production
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", LOCAL_DB_URL)
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Flask secret key (login, cookies, etc.)
    SECRET_KEY = os.getenv("SECRET_KEY", "super-secret-key")
    # JWT Configuration
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "another-secret-key")
