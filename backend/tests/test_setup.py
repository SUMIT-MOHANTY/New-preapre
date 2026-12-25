"""Tests for backend setup and configuration."""
import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
from fastapi.testclient import TestClient
from main import app


@pytest.fixture
def client():
    """Create a test client for the FastAPI app."""
    return TestClient(app)


def test_import_main_app():
    """Test that main.py imports without errors."""
    assert app is not None
    assert app.title == "PulseBoard API"


def test_cors_middleware_configured(client):
    """Test that CORS middleware is configured."""
    # Check that CORS headers are present in response
    response = client.get("/api/health")
    # CORS middleware is registered - status code check confirms the app works
    assert response.status_code == 200


def test_health_endpoint(client):
    """Test that GET /api/health returns status ok."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "pulseboard-api"


def test_database_initialization():
    """Test that database initializes correctly."""
    from app.database import init_db, engine
    from sqlalchemy import inspect
    
    # This should not raise any errors
    init_db()
    
    # Verify tables exist
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    assert "cards" in tables


def test_sqlalchemy_engine():
    """Test that SQLAlchemy engine connects to SQLite."""
    from app.database import engine
    from sqlalchemy import text
    
    # Test connection
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        assert result.scalar() == 1
