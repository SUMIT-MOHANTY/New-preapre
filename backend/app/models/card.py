from sqlalchemy import Column, Integer, String, DateTime, func
from app.models.base import Base


class Card(Base):
    __tablename__ = "cards"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, default="todo")  # 'todo', 'in_progress', 'done'
    priority = Column(String, default="medium")  # 'low', 'medium', 'high'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
