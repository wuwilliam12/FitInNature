from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Integer, String, Text, Float, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

db = SQLAlchemy()

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

# Association tables for many-to-many relationships
community_green_spaces = db.Table(
    'community_green_spaces',
    db.Column('community_id', db.Integer, db.ForeignKey('communities.id'), primary_key=True),
    db.Column('green_space_id', db.Integer, db.ForeignKey('greenspaces.id'), primary_key=True)
)

community_program_events = db.Table(
    'community_program_events',
    db.Column('community_id', db.Integer, db.ForeignKey('communities.id'), primary_key=True),
    db.Column('program_event_id', db.Integer, db.ForeignKey('program_events.id'), primary_key=True)
)

green_space_program_events = db.Table(
    'green_space_program_events',
    db.Column('green_space_id', db.Integer, db.ForeignKey('greenspaces.id'), primary_key=True),
    db.Column('program_event_id', db.Integer, db.ForeignKey('program_events.id'), primary_key=True)
)

class GreenSpace(db.Model, TimestampMixin):
    __tablename__ = "greenspaces"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # keep what you already show on the frontend:
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    type: Mapped[str | None] = mapped_column(String(64), index=True)     # "Park" for now
    address: Mapped[str | None] = mapped_column(String(255))
    operator: Mapped[str | None] = mapped_column(String(255), index=True)
    county: Mapped[str | None] = mapped_column(String(128), index=True)

    # coordinates as numeric columns so you can filter/sort later
    lat: Mapped[float | None] = mapped_column(Float(asdecimal=False), index=True)
    lon: Mapped[float | None] = mapped_column(Float(asdecimal=False), index=True)

    # helpful extras from Geoapify (optional but recommended)
    city: Mapped[str | None] = mapped_column(String(128), index=True)
    state: Mapped[str | None] = mapped_column(String(64), index=True)

    # for de-dup & idempotent seed runs
    source: Mapped[str | None] = mapped_column(String(32), index=True)       # "geoapify"
    external_id: Mapped[str | None] = mapped_column(String(64), unique=True, index=True)  # properties.place_id or osm_id

    # media you might add later
    image_url: Mapped[str | None] = mapped_column(String(512))
    maps_embed_url: Mapped[str | None] = mapped_column(String(512))

    # Relationships
    communities = db.relationship("Community", secondary=community_green_spaces, back_populates="green_spaces")
    program_events = db.relationship("ProgramEvent", secondary=green_space_program_events, back_populates="green_spaces")

class Community(db.Model, TimestampMixin):
    __tablename__ = "communities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    type: Mapped[str | None] = mapped_column(String(64), index=True)  # e.g., nonprofit, social
    membership: Mapped[str | None] = mapped_column(String(32))  # open/closed
    upcoming_involvements: Mapped[bool | None] = mapped_column(Boolean)  # true if has upcoming
    contact_info: Mapped[str | None] = mapped_column(String(255))  # email/phone/website

    # Relationships
    green_spaces = db.relationship("GreenSpace", secondary=community_green_spaces, back_populates="communities")
    program_events = db.relationship("ProgramEvent", secondary=community_program_events, back_populates="communities")

class ProgramEvent(db.Model, TimestampMixin):
    __tablename__ = "program_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    date: Mapped[datetime | None] = mapped_column(DateTime)
    location: Mapped[str | None] = mapped_column(String(255))
    type: Mapped[str | None] = mapped_column(String(64), index=True)  # e.g., music, sports
    cost: Mapped[float | None] = mapped_column(Float)

    # Relationships
    communities = db.relationship("Community", secondary=community_program_events, back_populates="program_events")
    green_spaces = db.relationship("GreenSpace", secondary=green_space_program_events, back_populates="program_events")
