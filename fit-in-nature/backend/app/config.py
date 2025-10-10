import os

class Config:
    SQLALCHEMY_DATABASE_URI = "mysql+pymysql://USER:PASSWORD@HOST:PORT/DBNAME"
    # SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'mysql+pymysql://root:Fitinnature25!@34.135.46.75:3306/fit_in_nature')
    SQLALCHEMY_TRACK_MODIFICATIONS = False