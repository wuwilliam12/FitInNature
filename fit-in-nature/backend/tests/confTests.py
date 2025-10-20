import os
import pytest
from datetime import date, datetime
from app import create_app, db
from app.models import GreenSpace, VisitorCenter, ActivityEvent, User

@pytest.fixture(scope="session", autouse=True)
def _env_for_tests():
    # Isolate DB in memory for the whole test session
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

        # --- Seed minimal but rich dataset ---
        # Green spaces
        gs1 = GreenSpace(
            id=1,
            name="Zion National Park",
            type="Park",
            parkcode="zion",
            coordinates="lat: 37.298, long: -113.026",
            address="Zion, UT",
            state="UT",
            entrance_fees="Free",
            url="https://nps.gov/zion",
            contactphone="111-111-1111",
            contactemail="zion@nps.gov",
            hours='{"monday":"9-5","tuesday":"9-5"}',
            description="A beautiful park.",
            images='["https://img/z1.jpg","https://img/z2.jpg"]',
        )
        gs2 = GreenSpace(
            id=2,
            name="Arches",
            type="Park",
            parkcode="arch",
            coordinates=None,
            address="Moab, UT",
            state="UT",
            entrance_fees="30 USD",
            url="https://nps.gov/arch",
            contactphone="222-222-2222",
            contactemail="arch@nps.gov",
            hours="{'mon':'9-6'}",  # single-quoted dict to exercise fallback parser
            description="Arches park.",
            images='[{"url":"https://img/a1.jpg"}]',
        )
        db.session.add_all([gs1, gs2])
        db.session.flush()

        # Visitor centers
        vc1 = VisitorCenter(
            id=10,
            name="Visitor Center",
            parkcode="zion",
            state="UT",
            directions="Go north",
            directionsurl="https://nps.gov/zion/dir",
            coordinates="lat: 37.3, long: -113.03",
            address="123 Main, Springdale",
            hours='{"wednesday":"10-4"}',
            url="https://nps.gov/zion/vc",
            contactphone="111-222-3333",
            contactemail="vc@zion.gov",
            amenities="parking,water",
            description="Main VC",
            images="https://img/vc1.jpg, https://img/vc2.jpg",
        )
        vc2 = VisitorCenter(
            id=11,
            name="Arches Visitor Center",
            parkcode="arch",
            state="UT",
            description="Arches VC",
        )
        db.session.add_all([vc1, vc2])
        db.session.flush()

        # Activities / Events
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
            images='[{"url":"https://img/e1.jpg"}]',
        )
        ae2 = ActivityEvent(
            id=101,
            name="Stargazing",
            eventid="E-2",
            parkcode="arch",
            location="Arches",
            time="21:00 - 23:00",
            date=None,  # NULL date to test NULLS LAST
            type="Astronomy",
            category="Night",
            cost="$10",
            description="Look at stars.",
            images='["https://img/e2.jpg"]',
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
            images=None,
        )
        db.session.add_all([ae1, ae2, ae3])

        # Auth user
        u = User(username="alice")
        u.set_password("supersecure")
        db.session.add(u)

        db.session.commit()

        yield app

        # teardown
        db.session.remove()
        db.drop_all()

@pytest.fixture()
def client(app):
    return app.test_client()