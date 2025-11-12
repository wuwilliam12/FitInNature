# pylint: disable=unsubscriptable-object
from datetime import date as DateType
from datetime import datetime
from typing import Any, cast

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from werkzeug.security import check_password_hash, generate_password_hash

from .db import db

database: Any = cast(Any, db)


AMENITIES_LIST = [
    "Assistive Listening Systems",
    "ATM/Cash Machine",
    "Baby Changing Station",
    "Benches/Seating",
    "Bus/Shuttle Stop",
    "Electrical Outlet/Cell Phone Charging",
    "First Aid/Medical Care Available",
    "Food/Drink",
    "Gifts/Souvenirs/Books",
    "Grill",
    "Historical/Interpretive Information/Exhibits",
    "Internet/Wifi Available",
    "Locker/Storage",
    "Parking",
    "Pet Waste Disposal",
    "Pets Allowed",
    "Picnic Table",
    "Playground",
    "Recycling",
    "Restroom",
    "Water",
    "Wheelchair Accessible",
]

TYPES_LIST = [
    "Boat Cruise",
    "Bus Tour",
    "Campfire/Evening Program",
    "Children’s Program",
    "Cultural/Craft Demonstration",
    "Exhibition/Show",
    "Festival",
    "Guided Tour",
    "Hike",
    "Living History",
    "Management/Planning",
    "Partner program",
    "Performance",
    "Ride",
    "Talk",
    "Volunteer Event",
    "Walk",
    "Other",
]


DESIGNATION_DICT = {
    "National and State Parks": "Park",
    "National Park": "Park",
    "Park": "Park",
    "Parkway": "Parkway",
    "National Battlefield": "Battlefield",
    "National Battlefield Park": "Battlefield",
    "National Historic Site": "Historic Site",
    "National Historic Trail": "Historic Site",
    "National Historical Park": "Historical Park",
    "National Historical Park and Preserve": "Historical Park",
    "Part of Colonial National Historical Park": "Historical Park",
    "National Military Park": "Military Park",
    "National Monument": "Monument",
    "National Monument and Historic Shrine": "Monument",
    "National Preserve": "Preserve",
    "National Seashore": "National Seashore",
    "National Recreation Rrea": "Recreation Area",
    "National River & Recreation Area": "Recreation Area",
}


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP"),
    )


# Association tables for many-to-many relationships
green_space_activities_events = database.Table(
    "green_space_activities_events",
    database.Column(
        "green_space_id",
        database.Integer,
        database.ForeignKey("green_spaces.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    database.Column(
        "activity_event_id",
        database.Integer,
        database.ForeignKey("activities_events.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

visitor_center_activities_events = database.Table(
    "visitor_center_activities_events",
    database.Column(
        "visitor_center_id",
        database.Integer,
        database.ForeignKey("visitor_centers.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    database.Column(
        "activity_event_id",
        database.Integer,
        database.ForeignKey("activities_events.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)

visitor_center_green_spaces = database.Table(
    "visitor_center_green_spaces",
    database.Column(
        "visitor_center_id",
        database.Integer,
        database.ForeignKey("visitor_centers.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    database.Column(
        "green_space_id",
        database.Integer,
        database.ForeignKey("green_spaces.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class GreenSpace(database.Model, TimestampMixin):
    __tablename__ = "green_spaces"
    __table_args__ = {"sqlite_autoincrement": True}

    id: Mapped[int | None] = mapped_column(
        Integer, primary_key=True, autoincrement=True, nullable=False
    )
    name: Mapped[str | None] = mapped_column(String(255), index=True, nullable=False)
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True, unique=True)
    latitude: Mapped[str | None] = mapped_column(Text)
    longitude: Mapped[str | None] = mapped_column(Text)
    mapurl: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    state: Mapped[str | None] = mapped_column(String(64), index=True)
    directions: Mapped[str | None] = mapped_column(Text)
    directionsurl: Mapped[str | None] = mapped_column(Text)
    activities: Mapped[str | None] = mapped_column(Text)
    topics: Mapped[str | None] = mapped_column(Text)
    cost: Mapped[str | None] = mapped_column(String(255))
    url: Mapped[str | None] = mapped_column(String(255), index=True)
    contactphone: Mapped[str | None] = mapped_column(String(64))
    contactemail: Mapped[str | None] = mapped_column(String(255))
    hours: Mapped[str | None] = mapped_column(Text)
    todayshours: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    image: Mapped[str] = mapped_column(Text)
    designation: Mapped[str] = mapped_column(Text)
    proximity: Mapped[str | None] = mapped_column(Text)

    # Relationships
    visitor_centers: Mapped[list["VisitorCenter"]] = relationship(
        "VisitorCenter",
        secondary=visitor_center_green_spaces,
        back_populates="green_spaces",
    )
    activities_events: Mapped[list["ActivityEvent"]] = relationship(
        "ActivityEvent",
        secondary=green_space_activities_events,
        back_populates="green_spaces",
    )


class VisitorCenter(database.Model, TimestampMixin):
    __tablename__ = "visitor_centers"
    __table_args__ = {"sqlite_autoincrement": True}

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True, nullable=True)
    state: Mapped[str | None] = mapped_column(String(64), index=True)
    directions: Mapped[str | None] = mapped_column(Text)
    directionsurl: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[str | None] = mapped_column(Text)
    longitude: Mapped[str | None] = mapped_column(Text)
    mapurl: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    hours: Mapped[str | None] = mapped_column(Text)
    todayshours: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str | None] = mapped_column(String(255), index=True)
    contactphone: Mapped[str | None] = mapped_column(String(64), index=True)
    contactemail: Mapped[str | None] = mapped_column(String(64), index=True)
    amenities: Mapped[str | None] = mapped_column(Text)
    filtered_amenities: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    image: Mapped[str] = mapped_column(Text)
    proximity: Mapped[str | None] = mapped_column(Text)

    # Relationships
    green_spaces: Mapped[list["GreenSpace"]] = relationship(
        "GreenSpace",
        secondary=visitor_center_green_spaces,
        back_populates="visitor_centers",
    )
    activities_events: Mapped[list["ActivityEvent"]] = relationship(
        "ActivityEvent",
        secondary=visitor_center_activities_events,
        back_populates="visitor_centers",
    )


class ActivityEvent(database.Model, TimestampMixin):
    __tablename__ = "activities_events"
    __table_args__ = {"sqlite_autoincrement": True}

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, autoincrement=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    eventid: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True, nullable=True)
    state: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[str | None] = mapped_column(Text)
    longitude: Mapped[str | None] = mapped_column(Text)
    mapurl: Mapped[str | None] = mapped_column(Text)
    time: Mapped[str | None] = mapped_column(String(64))
    date: Mapped[DateType | None] = mapped_column(Date)  # use Date consistently
    contactphone: Mapped[str | None] = mapped_column(String(64), index=True)
    contactemail: Mapped[str | None] = mapped_column(String(64), index=True)
    type: Mapped[str | None] = mapped_column(String(64), index=True)
    category: Mapped[str | None] = mapped_column(String(64), index=True)
    cost: Mapped[str | None] = mapped_column(String(255))
    infourl: Mapped[str | None] = mapped_column(String(255))
    regresurl: Mapped[str | None] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    image: Mapped[str] = mapped_column(Text)
    proximity: Mapped[str | None] = mapped_column(Text)

    # Relationships
    green_spaces: Mapped[list["GreenSpace"]] = relationship(
        "GreenSpace",
        secondary=green_space_activities_events,
        back_populates="activities_events",
    )
    visitor_centers: Mapped[list["VisitorCenter"]] = relationship(
        "VisitorCenter",
        secondary=visitor_center_activities_events,
        back_populates="activities_events",
    )

    bookmarks: Mapped[list["Bookmark"]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    attendances: Mapped[list["Attendance"]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )


class User(database.Model, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    reviews: Mapped[list["Review"]] = relationship(back_populates="user")
    bookmarks: Mapped[list["Bookmark"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    attendances: Mapped[list["Attendance"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )

    # Password methods to ensure encryption/safety
    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)


class Review(database.Model, TimestampMixin):
    __tablename__ = "reviews"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    review_text: Mapped[str | None] = mapped_column(Text)

    # Polymorphic target (since multiple target types - events and green spaces)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    target_id: Mapped[int] = mapped_column(Integer, nullable=False)
    target_type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )  # "event" or "green_space"

    # ensures unique review per user per target
    __table_args__ = (
        database.UniqueConstraint(
            "user_id", "target_id", "target_type", name="unique_user_target"
        ),
    )

    user: Mapped["User"] = relationship(back_populates="reviews")

    def to_dict(self):
        return {
            "id": self.id,
            "rating": self.rating,
            "review_text": self.review_text,
            "user_id": self.user_id,
            "username": self.user.username if self.user else None,
            "target_id": self.target_id,
            "target_type": self.target_type,
            "created_at": (
                self.created_at.isoformat() if hasattr(self, "created_at") else None
            ),
        }


class Bookmark(database.Model, TimestampMixin):
    __tablename__ = "bookmarks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    event_id: Mapped[int | None] = mapped_column(
        ForeignKey("activities_events.id"), nullable=True
    )

    user: Mapped["User"] = relationship(back_populates="bookmarks")
    event: Mapped["ActivityEvent"] = relationship(back_populates="bookmarks")


class Attendance(database.Model, TimestampMixin):
    __tablename__ = "attendances"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    event_id: Mapped[int | None] = mapped_column(
        ForeignKey("activities_events.id"), nullable=True
    )

    user: Mapped["User"] = relationship(back_populates="attendances")
    event: Mapped["ActivityEvent"] = relationship(back_populates="attendances")
