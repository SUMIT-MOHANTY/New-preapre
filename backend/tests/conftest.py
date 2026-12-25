"""Pytest configuration and fixtures for backend tests."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app
from app.database import get_db
from app.models.base import Base

# Test database URL
TEST_DATABASE_URL = "sqlite:///./test_kanban.db"

# Create test engine
engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    """Create a fresh database session for each test."""
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    # Create session
    session = TestingSessionLocal()
    
    try:
        yield session
    finally:
        session.close()
        # Drop tables
        Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db_session):
    """Create a test client with a test database session."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_get_db
    
    with TestClient(app) as test_client:
        yield test_client
    
    app.dependency_overrides.clear()


@pytest.fixture
def sample_card_data():
    """Return sample card data for testing."""
    return {
        "title": "Test Card",
        "description": "Test description",
        "status": "todo",
        "priority": "medium"
    }


@pytest.fixture
def create_card_fixture(client):
    """Helper fixture to create a card. Returns a function that creates a card."""
    def _create_card(**kwargs):
        data = {
            "title": kwargs.get("title", "Test Card"),
            "description": kwargs.get("description", "Test description"),
            "status": kwargs.get("status", "todo"),
            "priority": kwargs.get("priority", "medium")
        }
        response = client.post("/api/cards", json=data)
        return response
    return _create_card


@pytest.fixture
def create_card_helper():
    """Factory fixture that returns a function to create cards with client."""
    def _make_card(client, **kwargs):
        data = {
            "title": kwargs.get("title", "Test Card"),
            "description": kwargs.get("description", "Test description"),
            "status": kwargs.get("status", "todo"),
            "priority": kwargs.get("priority", "medium")
        }
        response = client.post("/api/cards", json=data)
        return response
    return _make_card
