# backend/tests/conftest.py
import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User, Review

@pytest.fixture(scope="session", autouse=True)
def _env_for_tests():
    os.environ["DATABASE_URL"] = "sqlite:///:memory:"
    os.environ["SECRET_KEY"] = "test-secret"
    os.environ["JWT_SECRET_KEY"] = "jwt-test-secret"
    yield

@pytest.fixture()
def app():
    app = create_app()
    app.config.update(
        TESTING=True,
        SQLALCHEMY_DATABASE_URI=os.environ["DATABASE_URL"],
        JSON_SORT_KEYS=False,
    )

    with app.app_context():
        db.drop_all()
        db.create_all()

        # ---------- GreenSpaces ----------
        gs1 = GreenSpace(
            id=1,
            name="Zion National Park",
            type="Park",
            parkcode="zion",
            latitude=37.298,                 # was coordinates=...
            longitude=-113.026,
            mapurl="https://maps.example/zion",
            address="Zion, UT",
            state="UT",
            cost="Free",
            url="https://nps.gov/zion",
            contactphone="111-111-1111",
            contactemail="zion@nps.gov",
            hours='{"monday":"9-5","tuesday":"9-5"}',
            description="A beautiful park.",
            image="https://img/z1.jpg",      # was images=...
        )
        gs2 = GreenSpace(
            id=2,
            name="Arches",
            type="Park",
            parkcode="arch",
            latitude=38.7331,
            longitude=-109.5925,
            mapurl="https://maps.example/arches",
            address="Moab, UT",
            state="UT",
            cost="30 USD",
            url="https://nps.gov/arch",
            contactphone="222-222-2222",
            contactemail="arch@nps.gov",
            hours="{'mon':'9-6'}",
            description="Arches park.",
            image="https://img/a1.jpg",      # was images=...
        )
        db.session.add_all([gs1, gs2]); db.session.flush()

        # ---------- VisitorCenters ----------
        vc1 = VisitorCenter(
            id=10,
            name="Visitor Center",
            parkcode="zion",
            state="UT",
            directions="Go north",
            directionsurl="https://nps.gov/zion/dir",
            latitude=37.300,                  # was coordinates=...
            longitude=-113.030,
            mapurl="https://maps.example/zion-vc",
            address="123 Main, Springdale",
            hours='{"wednesday":"10-4"}',
            url="https://nps.gov/zion/vc",
            contactphone="111-222-3333",
            contactemail="vc@zion.gov",
            amenities="parking,water",
            description="Main VC",
            image="https://img/vc1.jpg",      # was images=...
        )
        vc2 = VisitorCenter(
            id=11,
            name="Arches Visitor Center",
            parkcode="arch",
            state="UT",
            description="Arches VC",
            latitude=38.621,
            longitude=-109.620,
            mapurl="https://maps.example/arches-vc",
            image="https://img/vc2.jpg",
        )
        db.session.add_all([vc1, vc2]); 
        db.session.flush()
        
        # TODO delete
        # vc1.green_spaces.append(gs1)
        # vc2.green_spaces.append(gs2) 
        # gs1.activities_events.append(ae1) 
        # gs2.activities_events.extend([ae2, ae3]) 
        # vc1.activities_events.append(ae1)
        # vc2.activities_events.extend([ae2, ae3])
        # db.session.commit()

        # ---------- ActivityEvents ----------
        ae1 = ActivityEvent(
            id=100,
            name="Guided Hike",
            eventid="E-1",
            parkcode="zion",
            location="Zion",
            time="08:00 - 10:00",
            date=date(2099, 1, 1),
            contactphone="999-999-9999",
            contactemail="hike@zion.gov",
            type="Hiking",
            category="Outdoor",
            cost="Free",
            description="A fun hike.",
            latitude=37.299,
            longitude=-113.025,
            mapurl="https://maps.example/ae1",
            image="https://img/e1.jpg",       # was images=...
        )
        ae2 = ActivityEvent(
            id=101,
            name="Stargazing",
            eventid="E-2",
            parkcode="arch",
            location="Arches",
            time="21:00 - 23:00",
            date=None,  # NULL date for nulls-last tests
            type="Astronomy",
            category="Night",
            cost="$10",
            description="Look at stars.",
            latitude=38.734,
            longitude=-109.590,
            mapurl="https://maps.example/ae2",
            image="https://img/e2.jpg",
        )
        ae3 = ActivityEvent(
            id=102,
            name="Campfire Talk",
            eventid="E-3",
            parkcode="arch",
            location="Arches",
            time=None,
            date=date(2099, 5, 1),
            type="Education",
            category="Talk",
            cost="Paid 5 USD",
            description="Talk about geology.",
            latitude=38.735,
            longitude=-109.595,
            mapurl="https://maps.example/ae3",
            image="https://img/placeholder.jpg",
        )
        db.session.add_all([ae1, ae2, ae3])

        # ---------- User & Review ----------
        u = User(username="alice")
        u.set_password("supersecure")
        db.session.add(u)

        db.session.add(Review(
            # id=1,              
            user_id=1,          
            target_type="event",
            target_id=101,
            rating=5,
            review_text="Great!"
        ))

        db.session.commit()

        yield app

        db.session.remove()
        db.drop_all()

@pytest.fixture()
def client(app):
    return app.test_client()
