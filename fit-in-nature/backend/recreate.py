from sqlalchemy import text
from app import create_app, models as _models
from app.db import db

def main():
    app = create_app()

    with app.app_context():

        # TODO check code
        engine = db.engine
        with engine.begin() as conn:
            # 1) Disable FKs so we can drop anything in any order
            conn.execute(text("SET FOREIGN_KEY_CHECKS=0;"))

            # 2) Drop the legacy association tables that are no longer in models.py
            conn.execute(text("DROP TABLE IF EXISTS visitor_center_green_spaces"))
            conn.execute(text("DROP TABLE IF EXISTS green_space_activities_events"))
            conn.execute(text("DROP TABLE IF EXISTS visitor_center_activities_events"))

            # 3) Now drop everything the ORM knows about and recreate
            db.drop_all()
            db.create_all()

            # 4) Re-enable FKs
            conn.execute(text("SET FOREIGN_KEY_CHECKS=1;"))

        print("Tables recreated")

if __name__ == "__main__":
    main()