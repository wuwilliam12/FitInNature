# app/config.py
import os

# optional hardcoded fallback (encoded ! as %21)
DEFAULT_DB_URL = "mysql+pymysql://root:Fitinnature25%21@34.135.46.75:3306/fit_in_nature"

class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", DEFAULT_DB_URL)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
