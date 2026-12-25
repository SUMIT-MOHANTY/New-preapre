from sqlalchemy.orm import Session
from typing import List, Optional

from app.models.card import Card
from app.schemas.card import CardCreate, CardUpdate


def get_cards_filtered(
    db: Session,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    query: Optional[str] = None
) -> List[Card]:
    """Get cards with optional filtering by status, priority, and search query on title/description."""
    db_query = db.query(Card)
    
    if status:
        db_query = db_query.filter(Card.status == status)
    if priority:
        db_query = db_query.filter(Card.priority == priority)
    if query:
        search_filter = f"%{query}%"
        db_query = db_query.filter(
            (Card.title.ilike(search_filter)) | (Card.description.ilike(search_filter))
        )
    
    return db_query.order_by(Card.created_at.desc()).all()


def get_card_by_id(db: Session, card_id: int) -> Optional[Card]:
    """Get a single card by ID."""
    return db.query(Card).filter(Card.id == card_id).first()


def create_card(db: Session, card_create: CardCreate) -> Card:
    """Create a new card."""
    db_card = Card(
        title=card_create.title,
        description=card_create.description,
        status=card_create.status,
        priority=card_create.priority
    )
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    return db_card


def update_card(db: Session, card_id: int, card_update: CardUpdate) -> Optional[Card]:
    """Update a card with partial data."""
    db_card = db.query(Card).filter(Card.id == card_id).first()
    if not db_card:
        return None
    
    update_data = card_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_card, field, value)
    
    db.commit()
    db.refresh(db_card)
    return db_card


def delete_card(db: Session, card_id: int) -> bool:
    """Delete a card by ID."""
    db_card = db.query(Card).filter(Card.id == card_id).first()
    if not db_card:
        return False
    
    db.delete(db_card)
    db.commit()
    return True
