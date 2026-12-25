from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.schemas import CardCreate, CardUpdate, CardResponse
from app.crud.card import create_card, get_card_by_id, get_cards_filtered, update_card, delete_card

router = APIRouter(prefix="/api/cards", tags=["cards"])


@router.get("", response_model=List[CardResponse])
def list_cards(
    status: Optional[str] = Query(None, pattern="^(todo|in_progress|done)$"),
    priority: Optional[str] = Query(None, pattern="^(low|medium|high)$"),
    db: Session = Depends(get_db)
):
    """List all cards with optional filtering by status and priority."""
    return get_cards_filtered(db, status=status, priority=priority)


@router.get("/{card_id}", response_model=CardResponse)
def retrieve_card(card_id: int, db: Session = Depends(get_db)):
    """Get a single card by ID."""
    card = get_card_by_id(db, card_id)
    if not card:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return card


@router.post("", response_model=CardResponse, status_code=status.HTTP_201_CREATED)
def create_new_card(card: CardCreate, db: Session = Depends(get_db)):
    """Create a new card."""
    return create_card(db, card)


@router.patch("/{card_id}", response_model=CardResponse)
def update_existing_card(card_id: int, card: CardUpdate, db: Session = Depends(get_db)):
    """Partially update a card."""
    existing = get_card_by_id(db, card_id)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    return update_card(db, card_id, card)


@router.delete("/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_card(card_id: int, db: Session = Depends(get_db)):
    """Delete a card."""
    existing = get_card_by_id(db, card_id)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Card not found")
    delete_card(db, card_id)
    return None
