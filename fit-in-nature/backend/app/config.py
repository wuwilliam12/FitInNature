# app/config.py
import os

# optional hardcoded fallback (encoded ! as %21)
DEFAULT_DB_URL = "mysql+pymysql://admin:FitInNature25%21@fit-in-nature-db.cut0wm0cynk2.us-east-1.rds.amazonaws.com:3306/fit_in_nature"

class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", DEFAULT_DB_URL)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
