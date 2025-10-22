from datetime import datetime, date as DateType
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import Integer, String, Text, Float, DateTime, Date, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from typing import Optional
from werkzeug.security import generate_password_hash, check_password_hash
from app.db import db
import json

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

# Association tables for many-to-many relationships
green_space_activities_events = db.Table(
    'green_space_activities_events',
    db.Column('green_space_id', db.Integer, db.ForeignKey('green_spaces.id'), primary_key=True),
    db.Column('activity_event_id', db.Integer, db.ForeignKey('activities_events.id'), primary_key=True)
)

visitor_center_activities_events = db.Table(
    'visitor_center_activities_events',
    db.Column('visitor_center_id', db.Integer, db.ForeignKey('visitor_centers.id'), primary_key=True),
    db.Column('activity_event_id', db.Integer, db.ForeignKey('activities_events.id'), primary_key=True)
)

class GreenSpace(db.Model, TimestampMixin):
    __tablename__ = "green_spaces"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)

    # Make this the canonical key for joins
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True, unique=True)

    type: Mapped[str | None] = mapped_column(String(64), index=True)
    latitude: Mapped[str | None] = mapped_column(Text)
    longitude: Mapped[str | None] = mapped_column(Text)
    mapurl: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    state: Mapped[str | None] = mapped_column(String(64), index=True)
    directions: Mapped[str | None] = mapped_column(Text)
    directionsurl: Mapped[str | None] = mapped_column(Text)
    activities: Mapped[str | None] = mapped_column(Text)
    topics: Mapped[str | None] = mapped_column(Text)
    entrance_fees: Mapped[str | None] = mapped_column(String(255))
    url: Mapped[str | None] = mapped_column(String(64), index=True)
    contactphone: Mapped[str | None] = mapped_column(String(64))
    contactemail: Mapped[str | None] = mapped_column(String(255))
    hours: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    image: Mapped[str] = mapped_column(Text)

    # # Relationships
    # visitor_centers = db.relationship("VisitorCenter", secondary=visitor_center_green_spaces, back_populates="green_spaces")
    # activities_events = db.relationship("ActivityEvent", secondary=green_space_activities_events, back_populates="green_spaces")

    # Relationships (no association tables needed)
    events: Mapped[list["ActivityEvent"]] = relationship(
        back_populates="park", cascade="all, delete-orphan"
    )
    visitor_centers: Mapped[list["VisitorCenter"]] = relationship(
        back_populates="park", cascade="all, delete-orphan"
    )

class VisitorCenter(db.Model, TimestampMixin):
    __tablename__ = "visitor_centers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)

    # FK to green_spaces.parkcode
    parkcode: Mapped[str | None] = mapped_column(
        String(64),
        db.ForeignKey('green_spaces.parkcode', ondelete='SET NULL'),
        index=True,
        nullable=True,  # allow NULLs for events we can’t match
    )

    state: Mapped[str | None] = mapped_column(String(64), index=True)
    location: Mapped[str | None] = mapped_column(Text)
    directions: Mapped[str | None] = mapped_column(Text)
    directionsurl: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[str | None] = mapped_column(Text)
    longitude: Mapped[str | None] = mapped_column(Text)
    mapurl: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    hours: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str | None] = mapped_column(String(64), index=True)
    contactphone: Mapped[str | None] = mapped_column(String(64), index=True)
    contactemail: Mapped[str | None] = mapped_column(String(64), index=True)
    amenities: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    image: Mapped[str] = mapped_column(Text)


    # # Relationships
    # green_spaces = db.relationship("GreenSpace", secondary=visitor_center_green_spaces, back_populates="visitor_centers")
    # activities_events = db.relationship("ActivityEvent", secondary=visitor_center_activities_events, back_populates="visitor_centers")

    # The GreenSpace this VC belongs to
    park: Mapped["GreenSpace"] = relationship(back_populates="visitor_centers")

class ActivityEvent(db.Model, TimestampMixin):
    __tablename__ = "activities_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)

    # FK to green_spaces.parkcode
    parkcode: Mapped[str | None] = mapped_column(
        String(64),
        db.ForeignKey('green_spaces.parkcode', ondelete='SET NULL'),
        index=True,
        nullable=True,  # allow NULLs for events we can’t match
    )

    eventid: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    latitude: Mapped[str | None] = mapped_column(Text)
    longitude: Mapped[str | None] = mapped_column(Text)
    mapurl: Mapped[str | None] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(Text)
    time: Mapped[str | None] = mapped_column(String(64))
    date: Mapped[datetime | None] = mapped_column(Date)
    contactphone: Mapped[str | None] = mapped_column(String(64), index=True)
    contactemail: Mapped[str | None] = mapped_column(String(64), index=True)
    type: Mapped[str | None] = mapped_column(String(64), index=True)
    category: Mapped[str | None] = mapped_column(String(64), index=True)
    cost: Mapped[str | None] = mapped_column(String(255))
    infourl: Mapped[str | None] = mapped_column(String(255))
    regresurl: Mapped[str | None] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    image: Mapped[str] = mapped_column(Text)

    # # Relationships
    # green_spaces = db.relationship("GreenSpace", secondary=green_space_activities_events, back_populates="activities_events")
    # visitor_centers = db.relationship("VisitorCenter", secondary=visitor_center_activities_events, back_populates="activities_events")

    # The GreenSpace this event belongs to
    park: Mapped["GreenSpace"] = relationship(back_populates="events")

    bookmarks: Mapped[list["Bookmark"]] = relationship(back_populates="event", cascade="all, delete-orphan")
    attendances: Mapped[list["Attendance"]] = relationship(back_populates="event", cascade="all, delete-orphan")

class User(db.Model, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    reviews: Mapped[list["Review"]] = relationship(back_populates="user")
    bookmarks: Mapped[list["Bookmark"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    attendances: Mapped[list["Attendance"]] = relationship(back_populates="user", cascade="all, delete-orphan")

    # Password methods to ensure encryption/safety
    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

class Review(db.Model, TimestampMixin):
    __tablename__ = "reviews"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    review_text: Mapped[str | None] = mapped_column(Text)

    # Polymorphic target (since multiple target types - events and green spaces)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    target_id: Mapped[int] = mapped_column(Integer, nullable=False)
    target_type: Mapped[str] = mapped_column(String(50), nullable=False)  # "event" or "green_space"

    # ensures unique review per user per target
    __table_args__ = (
        db.UniqueConstraint('user_id', 'target_id', 'target_type', name='unique_user_target'),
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
            "created_at": self.created_at.isoformat() if hasattr(self, "created_at") else None,
        }

class Bookmark(db.Model, TimestampMixin):
    __tablename__ = "bookmarks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    event_id: Mapped[int | None] = mapped_column(ForeignKey("activities_events.id"), nullable=True)

    user: Mapped["User"] = relationship(back_populates="bookmarks")
    event: Mapped["ActivityEvent"] = relationship(back_populates="bookmarks")

class Attendance(db.Model, TimestampMixin):
    __tablename__ = "attendances"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    event_id: Mapped[int | None] = mapped_column(ForeignKey("activities_events.id"), nullable=True)

    user: Mapped["User"] = relationship(back_populates="attendances")
    event: Mapped["ActivityEvent"] = relationship(back_populates="attendances")