from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Integer, String, Text, Float, DateTime, Date, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func
from typing import Optional
from werkzeug.security import generate_password_hash, check_password_hash
from app.db import db

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

# Association tables for many-to-many relationships
visitor_center_green_spaces = db.Table(
    'visitor_center_green_spaces',
    db.Column('visitor_center_id', db.Integer, db.ForeignKey('visitor_centers.id'), primary_key=True),
    db.Column('green_space_id', db.Integer, db.ForeignKey('green_spaces.id'), primary_key=True)
)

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
    type: Mapped[str | None] = mapped_column(String(64), index=True)  # e.g., park, trail, preserve
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True)
    coordinates: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    state: Mapped[str | None] = mapped_column(String(64), index=True)
    directions: Mapped[str | None] = mapped_column(Text)
    directionsurl: Mapped[str | None] = mapped_column(Text)
    activities: Mapped[str | None] = mapped_column(Text)  # available activities
    topics: Mapped[str | None] = mapped_column(Text)  # topics/themes
    entrance_fees: Mapped[str | None] = mapped_column(String(255))
    url: Mapped[str | None] = mapped_column(String(64), index=True)
    contactphone: Mapped[str | None] = mapped_column(String(64))
    contactemail: Mapped[str | None] = mapped_column(String(255))
    hours: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    images_urls: Mapped[str | None] = mapped_column(Text)

    # Relationships
    visitor_centers = db.relationship("VisitorCenter", secondary=visitor_center_green_spaces, back_populates="green_spaces")
    activities_events = db.relationship("ActivityEvent", secondary=green_space_activities_events, back_populates="green_spaces")

class VisitorCenter(db.Model, TimestampMixin):
    __tablename__ = "visitor_centers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    state: Mapped[str | None] = mapped_column(String(64), index=True)
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True)
    directions: Mapped[str | None] = mapped_column(Text)
    directionsurl: Mapped[str | None] = mapped_column(Text)
    coordinates: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str | None] = mapped_column(Text)
    hours: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str | None] = mapped_column(String(64), index=True)
    contactphone: Mapped[str | None] = mapped_column(String(64), index=True)
    contactemail: Mapped[str | None] = mapped_column(String(64), index=True)
    amenities: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    images_urls: Mapped[str | None] = mapped_column(Text)

    # Relationships
    green_spaces = db.relationship("GreenSpace", secondary=visitor_center_green_spaces, back_populates="visitor_centers")
    activities_events = db.relationship("ActivityEvent", secondary=visitor_center_activities_events, back_populates="visitor_centers")

class ActivityEvent(db.Model, TimestampMixin):
    __tablename__ = "activities_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    parkcode: Mapped[str | None] = mapped_column(String(64), index=True)
    eventid: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    location: Mapped[str | None] = mapped_column(Text)
    time: Mapped[str | None] = mapped_column(String(64))
    date: Mapped[Optional[datetime.date]] = mapped_column(Date)
    contactphone: Mapped[str | None] = mapped_column(String(64), index=True)
    contactemail: Mapped[str | None] = mapped_column(String(64), index=True)
    type: Mapped[str | None] = mapped_column(String(64), index=True)
    category: Mapped[str | None] = mapped_column(String(64), index=True)
    cost: Mapped[str | None] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    images_urls: Mapped[str | None] = mapped_column(Text)

    # Relationships
    green_spaces = db.relationship("GreenSpace", secondary=green_space_activities_events, back_populates="activities_events")
    visitor_centers = db.relationship("VisitorCenter", secondary=visitor_center_activities_events, back_populates="activities_events")

class User(db.Model, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(128), nullable=False)

    # Password methods to ensure encryption/safety
    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)