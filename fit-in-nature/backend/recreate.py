from app import create_app
from app.db import db
from app import models as _models  # noqa: F401 (side-effect only)

def main():
    app = create_app()

    with app.app_context():
        db.drop_all()
        db.create_all()
        print("Tables recreated")

if __name__ == "__main__":
    main()