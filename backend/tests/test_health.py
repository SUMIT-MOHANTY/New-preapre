"""Tests for health endpoint."""
import pytest


class TestHealthEndpoint:
    """Test suite for health check endpoint."""
    
    def test_health_check_returns_200(self, client):
        """Test that GET /api/health returns 200 OK."""
        response = client.get("/api/health")
        assert response.status_code == 200
    
    def test_health_check_returns_status_ok(self, client):
        """Test that health endpoint returns status='ok' in JSON response."""
        response = client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
    
    def test_health_check_returns_service_name(self, client):
        """Test that health endpoint returns service name."""
        response = client.get("/api/health")
        data = response.json()
        assert data["service"] == "pulseboard-api"
