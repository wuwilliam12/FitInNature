from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Integer, String, Text, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

db = SQLAlchemy()

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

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
