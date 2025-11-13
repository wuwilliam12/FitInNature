from sqlalchemy import text

from app import create_app  # type: ignore[import]
from app.db import db  # type: ignore[import]

LEGACY_TABLES = [
    "visitor_center_green_spaces",
    "green_space_activities_events",
    "visitor_center_activities_events",
]


def _disable_fks(conn, dialect):
    if dialect == "sqlite":
        # must run on the same connection, outside an explicit transaction
        conn.exec_driver_sql("PRAGMA foreign_keys = OFF")
    elif dialect in ("mysql", "mariadb"):
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
    elif dialect in ("postgresql",):
        # PG doesn't have a global toggle; relying on drop order from SQLAlchemy
        pass


def _enable_fks(conn, dialect):
    if dialect == "sqlite":
        conn.exec_driver_sql("PRAGMA foreign_keys = ON")
    elif dialect in ("mysql", "mariadb"):
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
    elif dialect in ("postgresql",):
        pass


def main():
    app = create_app()
    with app.app_context():
        engine = db.engine
        dialect = engine.dialect.name

        # Use a single connection for the whole sequence so PRAGMAs apply.
        with engine.connect() as conn:
            # 1) Temporarily relax FKs (when supported)
            _disable_fks(conn, dialect)

            # 2) Drop legacy association tables that aren’t in models anymore
            for tbl in LEGACY_TABLES:
                conn.exec_driver_sql(f"DROP TABLE IF EXISTS {tbl}")

            # 3) Reflect current metadata and drop/create everything SQLAlchemy knows
            #    (bind=conn ensures we stay on the same connection)
            db.metadata.reflect(bind=conn)
            db.metadata.drop_all(bind=conn)
            db.metadata.create_all(bind=conn)

            # 4) Re-enable FK checks
            _enable_fks(conn, dialect)

        print("Tables recreated")


if __name__ == "__main__":
    main()
