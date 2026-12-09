from datetime import datetime
import uuid

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.utils.database import Base


def _gen_id() -> str:
    return str(uuid.uuid4())


class Book(Base):
    __tablename__ = "books"

    id = Column(String, primary_key=True, default=_gen_id)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String, nullable=False)
    author = Column(String, nullable=False, default="")
    code = Column(String, nullable=False, default="")
    category = Column(String, nullable=False, default="General")
    total_pages = Column(Integer, nullable=False, default=100)
    pages_read = Column(Integer, nullable=False, default=0)
    status = Column(String, nullable=False, default="not_started")
    spine_color = Column(String, nullable=False, default="amber")
    height = Column(String, nullable=False, default="md")
    description = Column(Text, nullable=False, default="")
    chapters = Column(JSON, nullable=False, default=list)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User")


class Note(Base):
    __tablename__ = "notes"

    id = Column(String, primary_key=True, default=_gen_id)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False, default="")
    subject = Column(String, nullable=False, default="General")
    book_id = Column(String, nullable=True)
    tags = Column(JSON, nullable=False, default=list)
    pinned = Column(Boolean, nullable=False, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User")


class Resource(Base):
    __tablename__ = "resources"

    id = Column(String, primary_key=True, default=_gen_id)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String, nullable=False)
    category = Column(String, nullable=False, default="Reference Link")
    subject = Column(String, nullable=False, default="General")
    format = Column(String, nullable=False, default="Link")
    url = Column(String, nullable=True)
    description = Column(Text, nullable=False, default="")
    book_id = Column(String, nullable=True)
    added_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User")
