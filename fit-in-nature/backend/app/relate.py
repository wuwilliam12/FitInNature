from sqlalchemy import text

from .db import db

ANTIJOIN_GS_AE = """
INSERT INTO green_space_activities_events (green_space_id, activity_event_id)
SELECT gs.id, ae.id
FROM activities_events ae
JOIN green_spaces gs ON LOWER(gs.parkcode)=LOWER(ae.parkcode)
LEFT JOIN green_space_activities_events j
  ON j.green_space_id=gs.id AND j.activity_event_id=ae.id
WHERE j.green_space_id IS NULL;
"""

ANTIJOIN_VC_GS = """
INSERT INTO visitor_center_green_spaces (visitor_center_id, green_space_id)
SELECT vc.id, gs.id
FROM visitor_centers vc
JOIN green_spaces gs ON LOWER(gs.parkcode)=LOWER(vc.parkcode)
LEFT JOIN visitor_center_green_spaces j
  ON j.visitor_center_id=vc.id AND j.green_space_id=gs.id
WHERE j.visitor_center_id IS NULL;
"""

ANTIJOIN_VC_AE = """
INSERT INTO visitor_center_activities_events (visitor_center_id, activity_event_id)
SELECT vc.id, ae.id
FROM visitor_centers vc
JOIN activities_events ae ON LOWER(vc.parkcode)=LOWER(ae.parkcode)
LEFT JOIN visitor_center_activities_events j
  ON j.visitor_center_id=vc.id AND j.activity_event_id=ae.id
WHERE j.visitor_center_id IS NULL;
"""


def backfill_relationships():
    """Idempotent backfill that works on SQLite/MySQL/Postgres."""
    db.session.execute(text(ANTIJOIN_GS_AE))
    db.session.execute(text(ANTIJOIN_VC_GS))
    db.session.execute(text(ANTIJOIN_VC_AE))
    db.session.commit()
    print("backfill_relationships complete")
